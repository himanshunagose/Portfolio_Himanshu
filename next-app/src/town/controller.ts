import { labelPriority, places } from "@/content/places";
import type { PlaceId } from "@/content/types";
import { OFFICE, UNITS_PER_METRE } from "./drawing";
import { project, unproject } from "./geometry";

interface View {
  x: number;
  y: number;
  k: number;
}

interface Elements {
  map: HTMLElement;
  camera: SVGGElement;
  panel: HTMLElement;
  /** In the same order as `places`. */
  pins: HTMLElement[];
}

interface Events {
  open: (id: PlaceId) => void;
  metres: (metres: number) => void;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ICON_PIN = 30;
const PIN_TAIL = 7;
const TAP_SLOP = 7;
const MAX_METRES = 200;
const LETTER_STOPS: [number, number, number][] = [[12.5, 18.5, 0], [12.5, 16, 0], [14.2, 16.6, 0], [15.1, 16.5, 0.4]];

/**
 * Moves the camera and the labels, and turns pointer input into events.
 * It writes to the DOM directly because it runs on every animation frame.
 * React owns everything else.
 */
export class TownController {
  view: View = { x: 0, y: 660, k: 0.5 };
  private frame = 0;
  private current: PlaceId | null = null;
  private lit: ReadonlySet<PlaceId> | null = null;
  private hot: string | null = null;
  private sizes: [number, number][] = [];
  private byPlace = new Map<string, Element[]>();
  private direction: [number, number] = [0, 1];
  private narrow = matchMedia("(max-width:900px)");
  private calm = matchMedia("(prefers-reduced-motion: reduce)");
  private abort = new AbortController();
  private resize: ResizeObserver;

  constructor(private el: Elements, private on: Events) {
    [...el.camera.querySelectorAll("[data-p]"), ...el.pins].forEach((e) => {
      const id = e.getAttribute("data-p")!;
      this.byPlace.set(id, [...(this.byPlace.get(id) ?? []), e]);
    });
    if (this.calm.matches) el.camera.querySelectorAll(".car").forEach((e) => e.remove());
    this.listen();
    this.measure();
    this.view = this.overview();
    this.draw();
    this.resize = new ResizeObserver(() => {
      this.measure();
      if (!this.current) this.view = this.overview();
      this.draw();
    });
    this.resize.observe(el.map);
    void document.fonts?.ready.then(() => {
      if (this.abort.signal.aborted) return;
      this.measure();
      this.draw();
    });
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.resize.disconnect();
  }

  /* ---------- views ---------- */

  /** The free space beside (or above) the panel. */
  private stage() {
    const { map, panel } = this.el;
    const w = map.clientWidth;
    const h = map.clientHeight;
    return this.narrow.matches
      ? { cx: w / 2, cy: (h - panel.offsetHeight) / 2 + 10, w, h: h - panel.offsetHeight }
      : { cx: (w + panel.offsetWidth + 24) / 2, cy: h / 2, w: w - panel.offsetWidth - 24, h };
  }

  private fitScale() {
    const { w, h } = this.stage();
    return Math.max(0.08, Math.min(w / 2750, h / 1650) * 0.97);
  }

  private overview(): View {
    return { x: 0, y: 660, k: this.fitScale() * (this.narrow.matches ? 1.5 : 1.1) };
  }

  private viewOf(id: PlaceId): View {
    if (id === "career") return { x: 120, y: 660, k: this.fitScale() * 1.35 };
    const [px, py, pz] = places.find((p) => p.id === id)!.at;
    const [x, y] = project(px, py, pz / 2);
    const wide = id === "mera-agent" || id === "attendance" || id === "edtech";
    return { x, y, k: (this.narrow.matches ? 0.72 : 1.12) * (wide ? 0.8 : 1) };
  }

  /** Go to a building, or to the whole town with `null`. */
  visit(id: PlaceId | null) {
    this.current = id;
    this.setHot(null);
    this.fly(id ? this.viewOf(id) : this.overview());
  }

  showAll() {
    this.fly(this.overview(), 900);
  }

  private fly(to: View, ms = 1300) {
    cancelAnimationFrame(this.frame);
    if (this.calm.matches) {
      this.view = to;
      this.draw();
      return;
    }
    const from = { ...this.view };
    const start = performance.now();
    /* Long trips pull back a little on the way. */
    const dip = clamp(Math.hypot(to.x - from.x, to.y - from.y) / 2600, 0, 0.38);
    const step = (now: number) => {
      const p = clamp((now - start) / ms);
      const e = p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2;
      this.view = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        k: from.k * (to.k / from.k) ** e * (1 - dip * Math.sin(Math.PI * e)),
      };
      this.draw();
      if (p < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  zoom(factor: number, px?: number, py?: number) {
    cancelAnimationFrame(this.frame);
    const { cx, cy } = this.stage();
    const dx = (px ?? cx) - cx;
    const dy = (py ?? cy) - cy;
    const { x, y, k: old } = this.view;
    const k = clamp(old * factor, this.fitScale() * 0.8, 2.4);
    this.view = { k, x: x + dx / old - dx / k, y: y + dy / old - dy / k };
    this.draw();
  }

  private pan(dx: number, dy: number) {
    cancelAnimationFrame(this.frame);
    this.view.x += dx / this.view.k;
    this.view.y += dy / this.view.k;
    this.draw();
  }

  /** Where a grid point is on the page. */
  toPage(x: number, y: number, z = 0): [number, number] {
    const [sx, sy] = project(x, y, z);
    const { cx, cy } = this.stage();
    const box = this.el.map.getBoundingClientRect();
    return [box.left + cx + (sx - this.view.x) * this.view.k, box.top + cy + (sy - this.view.y) * this.view.k];
  }

  /* ---------- drawing ---------- */

  private measure() {
    this.el.pins.forEach((p) => p.removeAttribute("data-mini"));
    this.sizes = this.el.pins.map((p) => [p.offsetWidth, p.offsetHeight]);
  }

  private pinOrder() {
    const weight = (i: number) => {
      const id = places[i].id;
      if (id === this.current) return -2;
      return this.lit?.has(id) ? -1 : labelPriority.indexOf(id);
    };
    return places.map((_, i) => i).sort((a, b) => weight(a) - weight(b));
  }

  private draw() {
    const { cx, cy } = this.stage();
    const v = this.view;
    v.k = clamp(v.k, this.fitScale() * 0.8, 2.4);
    v.x = clamp(v.x, -1250, 1250);
    v.y = clamp(v.y, -200, 1500);
    this.el.camera.setAttribute("transform", `translate(${cx - v.x * v.k} ${cy - v.y * v.k}) scale(${v.k})`);

    const spots = places.map((p) => {
      const [x, y] = project(...p.at);
      return [cx + (x - v.x) * v.k, cy + (y - v.y) * v.k];
    });
    /* Every place keeps a marker: its name if there is room, otherwise an icon. */
    const boxes = spots.map(() => [ICON_PIN, ICON_PIN]);
    const shown = places.map((_, i) => !this.el.pins[i].hasAttribute("data-ghost"));
    for (const i of this.pinOrder()) {
      const [w, h] = this.sizes[i];
      const [x, y] = spots[i];
      const free = spots.every(
        ([ox, oy], j) => j === i || !shown[j] || Math.abs(ox - x) >= (boxes[j][0] + w) / 2 + 2 || oy <= y - h - PIN_TAIL || oy - boxes[j][1] - PIN_TAIL >= y,
      );
      const named = free || places[i].id === this.current || places[i].id === "mera-agent";
      if (named) boxes[i] = [w, h];
      this.el.pins[i].toggleAttribute("data-mini", !named);
    }
    this.el.pins.forEach((pin, i) => {
      pin.style.transform = `translate(${spots[i][0].toFixed(1)}px,${(spots[i][1] - PIN_TAIL).toFixed(1)}px) translate(-50%,-100%)`;
    });
  }

  private mark(attribute: string, test: (id: PlaceId) => boolean) {
    this.byPlace.forEach((elements, id) => elements.forEach((e) => e.toggleAttribute(attribute, test(id as PlaceId))));
  }

  /** Light up some buildings and fade the rest. `null` switches it off. */
  light(ids: ReadonlySet<PlaceId> | null) {
    this.lit = ids;
    this.mark("data-in", (id) => !!ids?.has(id));
    this.draw();
  }

  /** Career replay: only these buildings exist yet. `null` shows the whole town. */
  built(ids: ReadonlySet<PlaceId> | null) {
    this.mark("data-ghost", (id) => !!ids && !ids.has(id));
    this.draw();
  }

  setHot(id: string | null) {
    if (id === this.hot) return;
    this.hot = id;
    this.mark("data-hot", (p) => p === id);
    this.el.map.toggleAttribute("data-can", !!id);
  }

  setPerson(metres: number) {
    const person = this.el.camera.querySelector(".emp")!;
    const reach = metres * UNITS_PER_METRE;
    const [x, y] = project(OFFICE[0] + this.direction[0] * reach, OFFICE[1] + this.direction[1] * reach);
    person.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    person.querySelector("text")!.textContent = `${metres} m, ${metres <= 100 ? "inside" : "outside"}`;
  }

  /** The letter that travels to the campus, one stop for each step of the demo. */
  setLetter(step: number) {
    const [x, y] = project(...LETTER_STOPS[clamp(step, 0, LETTER_STOPS.length - 1)]);
    this.el.camera.querySelector<SVGGElement>(".mail")!.style.transform = `translate(${x}px,${y}px)`;
  }

  /* ---------- input ---------- */

  private dragPerson(pageX: number, pageY: number) {
    const box = this.el.map.getBoundingClientRect();
    const { cx, cy } = this.stage();
    const [x, y] = unproject((pageX - box.left - cx) / this.view.k + this.view.x, (pageY - box.top - cy) / this.view.k + this.view.y);
    const dx = x - OFFICE[0];
    const dy = y - OFFICE[1];
    const distance = Math.hypot(dx, dy);
    if (distance > 0.05) this.direction = [dx / distance, dy / distance];
    const metres = Math.min(MAX_METRES, Math.round(distance / UNITS_PER_METRE));
    this.setPerson(metres);
    this.on.metres(metres);
  }

  private listen() {
    const { map, pins } = this.el;
    const { signal } = this.abort;
    const fingers = new Map<number, [number, number]>();
    let gap = 0;
    let tap: { id: PlaceId; x: number; y: number } | null = null;
    let holdingPerson = false;
    const placeUnder = (e: Event) => (e.target as Element).closest("[data-p]")?.getAttribute("data-p") as PlaceId | undefined;

    map.addEventListener("pointerdown", (e) => {
      cancelAnimationFrame(this.frame);
      const first = fingers.size === 0;
      holdingPerson = first && !!(e.target as Element).closest(".emp");
      const id = placeUnder(e);
      tap = first && !holdingPerson && e.button === 0 && id ? { id, x: e.clientX, y: e.clientY } : null;
      map.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      gap = 0;
    }, { signal });

    map.addEventListener("pointermove", (e) => {
      const last = fingers.get(e.pointerId);
      if (!last) {
        if (e.pointerType === "mouse") this.setHot(placeUnder(e) ?? null);
        return;
      }
      if (holdingPerson) return this.dragPerson(e.clientX, e.clientY + 20 * this.view.k);
      if (tap) {
        if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < TAP_SLOP) return;
        tap = null;
        this.setHot(null);
      }
      map.setAttribute("data-drag", "");
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 1) return this.pan(last[0] - e.clientX, last[1] - e.clientY);
      const [a, b] = [...fingers.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const box = map.getBoundingClientRect();
      if (gap) this.zoom(distance / gap, (a[0] + b[0]) / 2 - box.left, (a[1] + b[1]) / 2 - box.top);
      gap = distance;
    }, { signal });

    const release = (e: PointerEvent) => {
      fingers.delete(e.pointerId);
      gap = 0;
      holdingPerson = false;
      if (!fingers.size) map.removeAttribute("data-drag");
      if (e.type === "pointerup" && tap) this.on.open(tap.id);
      tap = null;
    };
    map.addEventListener("pointerup", release, { signal });
    map.addEventListener("pointercancel", release, { signal });
    map.addEventListener("pointerleave", () => this.setHot(null), { signal });

    map.addEventListener("wheel", (e) => {
      e.preventDefault();
      const box = map.getBoundingClientRect();
      this.zoom(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), e.clientX - box.left, e.clientY - box.top);
    }, { signal, passive: false });

    map.addEventListener("keydown", (e) => {
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-90, 0], ArrowRight: [90, 0], ArrowUp: [0, -90], ArrowDown: [0, 90] };
      if (arrows[e.key]) {
        e.preventDefault();
        this.pan(...arrows[e.key]);
      } else if (e.key === "+" || e.key === "=") this.zoom(1.3);
      else if (e.key === "-") this.zoom(0.77);
    }, { signal });

    pins.forEach((pin) => {
      pin.addEventListener("pointerenter", () => this.setHot(pin.dataset.p!), { signal });
      pin.addEventListener("pointerleave", () => this.setHot(null), { signal });
    });
  }
}
