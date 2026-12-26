/** Isometric drawing helpers. Every function returns SVG markup as a string. */

/** Size of one grid unit in SVG units. */
export const UNIT = 58;
const COS = 0.866;
const SIN = 0.5;

export type Point = [x: number, y: number, z?: number];

export function project(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * COS * UNIT, (x + y) * SIN * UNIT - z * UNIT];
}

/** The ground position under an SVG point. */
export function unproject(sx: number, sy: number): [number, number] {
  const a = sx / (COS * UNIT);
  const b = sy / (SIN * UNIT);
  return [(a + b) / 2, (b - a) / 2];
}

export const points = (list: Point[]) =>
  list.map(([x, y, z]) => project(x, y, z).map((n) => n.toFixed(1)).join(",")).join(" ");

export const polygon = (cls: string, ...list: Point[]) => `<polygon class="${cls}" points="${points(list)}"/>`;

export const line = (cls: string, list: Point[]) => `<polyline class="${cls}" points="${points(list)}"/>`;

export const flat = (cls: string, x: number, y: number, w: number, d: number, z = 0) =>
  polygon(cls, [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]);

/** Windows per unit: columns on the left face, columns on the right face, rows. */
export type Windows = [left: number, right: number, rows: number];

function windows(x: number, y: number, w: number, d: number, z: number, h: number, [left, right, rows]: Windows) {
  let out = "";
  const stepX = w / left;
  const stepY = d / right;
  const stepZ = h / rows;
  for (let row = 0; row < rows; row++) {
    const bottom = z + row * stepZ + stepZ * 0.28;
    const top = bottom + stepZ * 0.46;
    for (let i = 0; i < left; i++) {
      const a = x + i * stepX + stepX * 0.24;
      const b = a + stepX * 0.52;
      const cls = (i * 7 + row * 5) % 4 ? "wn" : "wn dk";
      out += polygon(cls, [a, y + d, bottom], [b, y + d, bottom], [b, y + d, top], [a, y + d, top]);
    }
    for (let i = 0; i < right; i++) {
      const a = y + i * stepY + stepY * 0.24;
      const b = a + stepY * 0.52;
      const cls = (i * 3 + row * 7) % 4 ? "wn" : "wn dk";
      out += polygon(cls, [x + w, a, bottom], [x + w, b, bottom], [x + w, b, top], [x + w, a, top]);
    }
  }
  return out;
}

export function box(cls: string, x: number, y: number, w: number, d: number, h: number, z = 0, win?: Windows) {
  const left: Point[] = [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]];
  const right: Point[] = [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]];
  return (
    polygon(cls, ...left) + polygon("s1", ...left) + polygon(cls, ...right) + polygon("s2", ...right) +
    flat(cls, x, y, w, d, z + h) + (win ? windows(x, y, w, d, z, h, win) : "")
  );
}

export const shadow = (x: number, y: number, w: number, d: number, h: number) =>
  polygon("sh", [x + w, y], [x + w + h * 0.5, y + h * 0.18], [x + w + h * 0.5, y + d + h * 0.18], [x + h * 0.5, y + d + h * 0.18], [x, y + d]);

export function roof(cls: string, x: number, y: number, w: number, d: number, z: number, h: number) {
  const mid = y + d / 2;
  const gable: Point[] = [[x + w, y, z], [x + w, y + d, z], [x + w, mid, z + h]];
  return (
    polygon(cls, [x, y, z], [x + w, y, z], [x + w, mid, z + h], [x, mid, z + h]) +
    polygon(cls, [x, y + d, z], [x + w, y + d, z], [x + w, mid, z + h], [x, mid, z + h]) +
    polygon("wa", ...gable) + polygon("s2", ...gable)
  );
}

export const house = (cls: string, x: number, y: number, k = 1) =>
  shadow(x, y, 1.2 * k, k, 0.8) + box("wa", x, y, 1.2 * k, k, 0.6 * k, 0, [2, 1, 1]) +
  roof(cls, x - 0.08, y - 0.08, 1.2 * k + 0.16, k + 0.16, 0.6 * k, 0.5 * k);

export function tree(x: number, y: number, s = 1) {
  const [a, b] = project(x, y);
  const r = 17 * s;
  return (
    `<ellipse class="sh" cx="${a + 9 * s}" cy="${b + 2}" rx="${r}" ry="${r * 0.45}"/><path class="tk" d="M${a} ${b}v${-16 * s}"/>` +
    `<circle class="tr" cx="${a}" cy="${b - 27 * s}" r="${r}"/>` +
    `<path class="tl" d="M${a - r * 0.95} ${b - 30 * s}a${r} ${r} 0 0 1 ${r * 1.5} ${-r * 0.55}a${r * 1.2} ${r * 1.2} 0 0 0 ${-r * 1.5} ${r * 0.55}z"/>`
  );
}

/** A circle lying on the ground. */
export function ring(cls: string, x: number, y: number, r: number) {
  const [a, b] = project(x, y);
  return `<ellipse class="${cls}" cx="${a}" cy="${b}" rx="${r * 1.2247 * UNIT}" ry="${r * 0.7071 * UNIT}"/>`;
}

/** Free-form markup placed at a grid point. */
export function at(x: number, y: number, z: number, draw: (sx: number, sy: number) => string) {
  const [a, b] = project(x, y, z);
  return draw(a, b);
}

/** An image fixed to the left-facing wall of a box. */
export function wallImage(href: string, pxW: number, pxH: number, x: number, y: number, top: number, width: number) {
  const height = (width * pxH) / pxW;
  const [e, f] = project(x, y, top);
  return `<image href="${href}" width="${pxW}" height="${pxH}" preserveAspectRatio="none" transform="matrix(${(COS * UNIT * width) / pxW} ${(SIN * UNIT * width) / pxW} 0 ${(UNIT * height) / pxH} ${e} ${f})"/>`;
}
