import type { PlaceId } from "@/content/types";
import { at, box, flat, house, line, points, polygon, project, ring, roof, shadow, tree, wallImage, type Point } from "./geometry";

/** Where the attendance radius sits, and how many grid units make one metre. */
export const OFFICE: [number, number] = [9.4, 15.4];
export const UNITS_PER_METRE = 3.3 / 100;

/** The town is 5 roads by 5 roads with a 4 x 4 grid of lots between them. */
const lotOrigin = (col: number, row: number): [number, number] => [col * 6 + 1, row * 6 + 1];

const lots: Record<PlaceId, [col: number, row: number]> = {
  skills: [1, 0], studio: [2, 0], build: [3, 0],
  education: [0, 1], about: [1, 1], "mera-agent": [2, 1], "skill-connect": [3, 1],
  grocery: [0, 2], attendance: [1, 2], edtech: [2, 2], career: [3, 2],
  contact: [1, 3], services: [2, 3],
};

class Scene {
  ground = "";
  private solids: { depth: number; svg: string }[] = [];

  /** Solids are painted back to front, by the depth of their front corner. */
  add(place: PlaceId | null, x: number, y: number, svg: string) {
    this.solids.push({ depth: x + y, svg: place ? `<g class="bd" data-p="${place}">${svg}</g>` : svg });
  }
  trees(place: PlaceId | null, x: number, y: number, list: [number, number, number?][]) {
    list.forEach(([i, j, s]) => this.add(place, x + i, y + j, tree(x + i, y + j, s)));
  }
  pave(col: number, row: number, cls = "pv") {
    const [x, y] = lotOrigin(col, row);
    this.ground += flat(cls, x + 0.15, y + 0.15, 4.7, 4.7);
    return [x, y] as const;
  }
  paint() {
    return this.solids.sort((a, b) => a.depth - b.depth).map((s) => s.svg).join("");
  }
}

function land(s: Scene) {
  s.ground +=
    flat("cl", -1.6, -1.6, 28.2, 28.2, -0.75) +
    polygon("cl", [-1.6, 26.6, -0.75], [26.6, 26.6, -0.75], [26.6, 26.6, 0], [-1.6, 26.6, 0]) +
    polygon("cl s", [26.6, -1.6, -0.75], [26.6, 26.6, -0.75], [26.6, 26.6, 0], [26.6, -1.6, 0]) +
    flat("gr", -1.6, -1.6, 28.2, 28.2);
  for (let i = 0; i < 5; i++) s.ground += flat("rd", i * 6, 0, 1, 25) + flat("rd", 0, i * 6, 25, 1);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const a = j * 6 + 1.4;
      const b = j * 6 + 6;
      s.ground += line("ln", [[i * 6 + 0.5, a], [i * 6 + 0.5, b]]) + line("ln", [[a, i * 6 + 0.5], [b, i * 6 + 0.5]]);
    }
}

function office(s: Scene) {
  const [x, y] = s.pave(1, 1);
  s.add("about", x + 2.4, y + 2.4,
    shadow(x + 1.3, y + 1.3, 2.2, 2.2, 3) + box("nv", x + 1.3, y + 1.3, 2.2, 2.2, 3.4, 0, [4, 4, 6]) + box("rdx", x + 1.7, y + 1.7, 1.4, 1.4, 0.5, 3.4) +
    at(x + 2.4, y + 2.4, 3.9, (a, b) => `<path class="ma" d="M${a} ${b}v-92"/><path class="fl" d="M${a} ${b - 92}l58 13l-58 15z"/>`));
  s.trees("about", x, y, [[0.7, 4.2], [4.2, 0.8], [4.3, 4.3, 0.8], [0.7, 0.8, 0.9]]);
}

/** The landmark: a phone as tall as a tower, showing a real store screenshot. */
function meraAgent(s: Scene) {
  const [x, y] = lotOrigin(2, 1);
  const houses: [string, number, number][] = [["ye", 3.5, 0.5], ["rdx", 3.5, 2.7], ["nv2", 1.2, 3.55]];
  houses.forEach(([c, i, j]) => s.add("mera-agent", x + i + 0.6, y + j + 0.5, house(c, x + i, y + j, 0.95)));
  const px = x + 0.5;
  const py = y + 1.1;
  const width = 2.24;
  const height = (width * 950) / 440;
  s.add("mera-agent", x + 1.7, y + 1.4,
    shadow(px, py, 2.5, 0.5, 3) + box("cm", px - 0.15, py - 0.15, 2.8, 0.8, 0.18) + box("nv", px, py, 2.5, 0.5, height + 0.28, 0.18) +
    wallImage("/images/mera-agent-match.webp", 440, 950, px + 0.13, py + 0.5, height + 0.33, width));
  s.ground += flat("pv", x, y + 2.1, 5, 0.5);
  s.trees("mera-agent", x, y, [[0.5, 0.5, 0.8], [3.2, 4.6, 0.7], [4.6, 2.2, 0.7]]);
}

function campus(s: Scene) {
  const [x, y] = s.pave(2, 2);
  s.add("edtech", x + 1.2, y + 2, shadow(x + 0.5, y + 0.5, 1.3, 3.8, 1.5) + box("ye", x + 0.5, y + 0.5, 1.3, 3.8, 1.5, 0, [2, 6, 2]));
  s.add("edtech", x + 3.2, y + 1.1, shadow(x + 1.8, y + 0.5, 2.6, 1.3, 1.5) + box("ye", x + 1.8, y + 0.5, 2.6, 1.3, 1.5, 0, [4, 2, 2]));
  s.add("edtech", x + 2.2, y + 2.2,
    box("wa", x + 1.5, y + 1.5, 1, 1, 2.9) + roof("rdx", x + 1.42, y + 1.42, 1.16, 1.16, 2.9, 0.6) +
    at(x + 2, y + 2.5, 2.35, (a, b) => `<ellipse class="ck" cx="${a}" cy="${b}" rx="17" ry="20" transform="skewY(30)" transform-origin="${a} ${b}"/><path class="ch" d="M${a} ${b - 12}v12l8 9"/>`));
  s.ground += flat("gr2", x + 2.2, y + 2.7, 2.3, 1.8);
  s.trees("edtech", x, y, [[4.2, 4.2, 0.9], [2.7, 4.2, 0.8]]);
}

function attendance(s: Scene) {
  const [x, y] = s.pave(1, 2);
  s.add("attendance", x + 2.4, y + 2.4, shadow(x + 1.5, y + 1.5, 1.8, 1.8, 2.1) + box("gn", x + 1.5, y + 1.5, 1.8, 1.8, 2.1, 0, [3, 3, 4]) + box("wa", x + 2, y + 2, 0.8, 0.8, 0.3, 2.1));
  s.trees("attendance", x, y, [[0.6, 0.7, 0.8], [4.4, 4.3, 0.8]]);
}

function market(s: Scene) {
  const [x, y] = s.pave(0, 2);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const a = x + 0.5 + i * 1.5;
      const b = y + 0.9 + j * 2.1;
      s.add("grocery", a + 0.5, b + 0.5,
        shadow(a, b, 1, 1.1, 0.6) + box("wa", a, b, 1, 1.1, 0.35) + box(["rdx", "ye", "gn"][(i + j) % 3], a - 0.1, b - 0.1, 1.2, 1.3, 0.14, 0.75) + box("wa", a + 0.3, b - 0.1, 0.24, 1.3, 0.15, 0.75));
    }
}

function workshop(s: Scene) {
  const [x, y] = s.pave(3, 1);
  s.add("skill-connect", x + 2, y + 2.3,
    shadow(x + 0.8, y + 1, 2.8, 2.4, 1.2) + box("rdx", x + 0.8, y + 1, 2.8, 2.4, 1.1, 0, [4, 3, 1]) +
    [0, 1, 2].map((i) => roof("nv2", x + 0.8, y + 1 + i * 0.8, 2.8, 0.8, 1.1, 0.45)).join("") + box("nv", x + 1.1, y + 1.2, 0.35, 0.35, 1.4, 1.1));
  s.trees("skill-connect", x, y, [[4.4, 0.6, 0.9], [4.4, 4.4, 0.8]]);
}

function university(s: Scene) {
  const [x, y] = s.pave(0, 1, "gr2");
  s.ground += flat("pv", x + 1.9, y + 3.2, 1, 1.8);
  s.add("education", x + 2.4, y + 2,
    shadow(x + 0.7, y + 0.8, 3.4, 2.2, 1.4) + box("wa", x + 0.5, y + 0.7, 3.8, 2.6, 0.16) + box("wa", x + 0.8, y + 0.9, 3.2, 2, 1.3, 0.16) +
    [0, 1, 2, 3, 4].map((i) => box("cm", x + 0.9 + i * 0.68, y + 2.95, 0.2, 0.2, 1.3, 0.16)).join("") +
    box("wa", x + 0.7, y + 0.8, 3.4, 2.4, 0.14, 1.46) + roof("nv2", x + 0.7, y + 0.8, 3.4, 2.4, 1.6, 0.7));
  s.trees("education", x, y, [[0.6, 4.3], [4.2, 4.3], [4.6, 0.6, 0.8]]);
}

function library(s: Scene) {
  const [x, y] = s.pave(1, 0);
  const book = (cls: string, i: number) => {
    const front = y + 3.6 + (i % 3) * 0.1;
    const z = i * 0.42;
    return box(cls, x + 0.8 + (i % 2) * 0.22, y + 0.8 + (i % 3) * 0.1, 3 - (i % 2) * 0.2, 2.8, 0.42, z) +
      polygon("wa", [x + 1.1, front, z + 0.1], [x + 3.4, front, z + 0.1], [x + 3.4, front, z + 0.31], [x + 1.1, front, z + 0.31]);
  };
  s.add("skills", x + 2.3, y + 2.3, shadow(x + 0.8, y + 0.8, 3.1, 3, 1.8) + ["nv2", "rdx", "ye", "gn", "nv"].map(book).join(""));
  s.trees("skills", x, y, [[4.5, 0.5, 0.8], [0.5, 4.5, 0.8]]);
}

function studio(s: Scene) {
  const [x, y] = lotOrigin(2, 0);
  s.add("studio", x + 1.6, y + 2, house("nv2", x + 1, y + 1.4, 1.5));
  s.trees("studio", x, y, [[3.9, 0.8], [0.5, 0.7], [4.3, 3.9, 1.1], [3.4, 4.4, 0.8], [0.6, 4.2, 0.9]]);
}

function company(s: Scene) {
  const [x, y] = s.pave(3, 2);
  s.add("career", x + 1.4, y + 2, shadow(x + 0.7, y + 0.9, 1.6, 2.6, 2.6) + box("cm", x + 0.7, y + 0.9, 1.6, 2.6, 2.7, 0, [3, 4, 5]));
  s.add("career", x + 3.3, y + 2.9, shadow(x + 2.3, y + 1.9, 2, 2, 1.4) + box("rdx", x + 2.3, y + 1.9, 2, 2, 1.5, 0, [3, 3, 3]));
  s.trees("career", x, y, [[4.4, 0.7], [0.6, 4.4, 0.8]]);
}

function depot(s: Scene) {
  const [x, y] = s.pave(2, 3);
  const door = (i: number) => {
    const a = x + 0.9 + i * 1.1;
    return polygon("cm", [a, y + 2.7, 0], [a + 0.8, y + 2.7, 0], [a + 0.8, y + 2.7, 0.75], [a, y + 2.7, 0.75]);
  };
  s.add("services", x + 2.2, y + 1.6, shadow(x + 0.6, y + 0.6, 3.6, 2.1, 1.1) + box("nv2", x + 0.6, y + 0.6, 3.6, 2.1, 1.1) + box("wa", x + 0.6, y + 0.6, 3.6, 2.1, 0.12, 1.1) + [0, 1, 2].map(door).join(""));
  const vans: [string, number][] = [["ye", 1], ["rdx", 3.1]];
  vans.forEach(([c, i]) => s.add("services", x + i + 0.4, y + 3.8, box(c, x + i, y + 3.4, 0.55, 1, 0.42, 0.1) + box("wa", x + i + 0.05, y + 4.35, 0.45, 0.32, 0.3, 0.1)));
}

function postOffice(s: Scene) {
  const [x, y] = s.pave(1, 3);
  s.add("contact", x + 2.1, y + 2, shadow(x + 0.8, y + 1, 2.8, 2, 1.2) + box("rdx", x + 0.8, y + 1, 2.8, 2, 1.2, 0, [4, 3, 1]) + box("wa", x + 0.7, y + 0.9, 3, 2.2, 0.14, 1.2));
  const a = x + 3.1;
  const b = y + 3.86;
  s.add("contact", x + 4, y + 4, box("nv", x + 3.6, y + 3.7, 0.15, 0.15, 0.4) + box("wa", a, y + 3.7, 1.3, 0.16, 0.9, 0.35) + line("ev", [[a, b, 1.25], [a + 0.65, b, 0.72], [a + 1.3, b, 1.25]]));
  s.trees("contact", x, y, [[0.5, 4.4, 0.9], [4.5, 0.6, 0.8]]);
}

function buildingSite(s: Scene) {
  const [x, y] = s.pave(3, 0);
  s.ground += flat("dirt", x + 0.45, y + 0.9, 3, 3.4);
  const columns: [number, number][] = [[0, 0], [2.12, 0], [0, 2.22], [1.06, 2.22], [2.12, 1.1], [2.12, 2.22]];
  const floor = (k: number) =>
    box("cm", x + 0.8, y + 1.4, 2.3, 2.4, 0.16, k * 1.05) +
    (k < 2 ? columns.map(([i, j]) => box("wa", x + 0.8 + i, y + 1.4 + j, 0.18, 0.18, 0.89, k * 1.05 + 0.16)).join("") : box("rdx", x + 1, y + 1.7, 1, 0.9, 0.5, k * 1.05 + 0.16));
  s.add("build", x + 1.9, y + 2.6, shadow(x + 0.8, y + 1.4, 2.3, 2.4, 1.6) + [0, 1, 2].map(floor).join(""));
  s.add("build", x + 4, y + 1,
    box("cm", x + 3.6, y + 0.6, 0.8, 0.8, 0.2) + box("ye", x + 3.86, y + 0.86, 0.28, 0.28, 5, 0.2) + box("nv", x + 4.35, y + 0.8, 0.5, 0.4, 0.5, 4.7) + box("ye", x + 0.9, y + 0.9, 3.9, 0.2, 0.2, 5.2) +
    at(x + 1.7, y + 1, 5.2, (a, b) => `<path class="ma" d="M${a} ${b}v96"/><path class="rdx" d="M${a - 13} ${b + 96}h26v15h-26z"/>`));
  [0, 1.1, 2.2].forEach((i) => s.add("build", x + 1 + i, y + 4.55, box(i === 1.1 ? "wa" : "rdx", x + 0.7 + i, y + 4.5, 0.8, 0.1, 0.3, 0.12)));
}

function scenery(s: Scene) {
  let [x, y] = lotOrigin(0, 0);
  s.ground += flat("wt", x + 0.3, y + 0.3, 4.5, 4.5) + flat("wt2", x + 0.3, y + 0.3, 4.5, 0.28);
  s.add(null, x + 2.5, y + 2.5, box("wa", x + 2, y + 2.2, 1.2, 0.5, 0.22) +
    at(x + 2.6, y + 2.4, 0.2, (a, b) => `<path class="ma" d="M${a} ${b}v-86"/><path class="wa" d="M${a + 4} ${b - 84}l36 62h-36z"/><path class="rdx" d="M${a - 4} ${b - 74}l-24 52h24z"/>`));
  [x, y] = lotOrigin(0, 3);
  s.trees(null, x, y, [[0.8, 0.8, 1.1], [2.2, 0.7, 0.9], [3.9, 1, 1.2], [1.2, 2.3, 1], [2.9, 2.5, 1.3], [4.3, 2.8, 0.9], [0.7, 3.9, 1.2], [2.3, 4.2, 1], [3.8, 4.2, 1.1]]);
  [x, y] = lotOrigin(3, 3);
  s.ground += flat("gr2", x + 0.3, y + 0.3, 4.4, 4.4) + flat("gr", x + 1.1, y + 0.9, 2.8, 3.2) + line("pl", [[x + 1.1, y + 2.5], [x + 3.9, y + 2.5]]) + ring("pl", x + 2.5, y + 2.5, 0.55);
  s.trees(null, x, y, [[0.6, 4.5, 0.8], [4.5, 4.5, 0.8], [4.5, 0.5, 0.8]]);
}

/** University, freelance studio, company: the walk drawn on the career page. */
const careerPath: Point[] = [[3.4, 12.5], [6.5, 12.5], [6.5, 6.5], [15.4, 6.5], [18.5, 6.5], [18.5, 18.5], [21.4, 18.5]];
const careerStops: [number, number][] = [[3.4, 12.5], [15.4, 6.5], [21.4, 18.5]];

const carLoops: { cls: string; seconds: number; path: [number, number][] }[] = [
  { cls: "rdx", seconds: 46, path: [[0.5, 6.3], [12.3, 6.3], [12.3, 18.7], [0.5, 18.7]] },
  { cls: "wa", seconds: 80, path: [[24.6, 12.3], [18.3, 12.3], [18.3, 0.3], [6.6, 0.3], [6.6, 24.5], [24.6, 24.5]] },
];

const car = ({ cls, seconds, path }: (typeof carLoops)[number]) => {
  const d = [...path, path[0]].map(([x, y]) => project(x, y).map(Math.round).join(" ")).join("L");
  return `<g class="car"><ellipse class="${cls}" rx="15" ry="9"/><ellipse class="wn" cy="-3" rx="8" ry="4.5"/><animateMotion dur="${seconds}s" repeatCount="indefinite" path="M${d}"/></g>`;
};

/** The arc between two houses on the Mera Agent lot. */
function dealArc() {
  const [ax, ay] = project(17.1, 8, 1.3);
  const [bx, by] = project(17.1, 10.2, 1.3);
  return `<path class="deal" d="M${ax} ${ay}Q${(ax + bx) / 2} ${Math.min(ay, by) - 170} ${bx} ${by}"/>`;
}

const person =
  `<g class="emp"><circle class="hit" cy="-34" r="46"/><ellipse class="sh" rx="20" ry="9"/><path class="body" d="M0 0C-9-16-24-30-24-48a24 24 0 0 1 48 0C24-30 9-16 0 0z"/>` +
  `<circle class="hd" cy="-54" r="7"/><path class="hd" d="M-12-38c1-10 23-10 24 0z"/><rect x="-92" y="14" width="184" height="44" rx="10"/><text y="44" text-anchor="middle"></text></g>`;

const letter = `<g class="mail"><g><ellipse class="sh" cy="4" rx="22" ry="8"/><rect x="-34" y="-66" width="68" height="46" rx="7"/><path d="M-32-63 0-38l32-25"/></g></g>`;

export function drawTown() {
  const s = new Scene();
  land(s);
  [office, meraAgent, campus, attendance, market, workshop, university, library, studio, company, depot, postOffice, buildingSite, scenery].forEach((draw) => draw(s));

  const lotOutlines = (Object.keys(lots) as PlaceId[])
    .map((id) => {
      const [x, y] = lotOrigin(...lots[id]);
      return `<polygon class="lot" data-p="${id}" points="${points([[x + 0.1, y + 0.1], [x + 4.9, y + 0.1], [x + 4.9, y + 4.9], [x + 0.1, y + 4.9]])}"/>`;
    })
    .join("");

  const route = line("rt0", careerPath) + line("rt", careerPath) + careerStops.map(([x, y]) => ring("rp", x, y, 0.28)).join("");
  return s.ground + lotOutlines + ring("rr", ...OFFICE, 100 * UNITS_PER_METRE) + route + carLoops.map(car).join("") + s.paint() + dealArc() + person + letter;
}

