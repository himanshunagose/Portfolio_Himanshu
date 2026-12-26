import { describe, expect, it } from "vitest";
import { audiences, labelPriority, milestones, places } from "@/content/places";
import { projects, skills } from "@/content/portfolio";
import { project, unproject } from "@/town/geometry";
import { drawTown } from "@/town/drawing";
import { validate } from "./contact";
import { routeFor, stepsFor } from "./notification";
import { searchPlaces } from "./search";
import { projectsUsing } from "./skills";
import { viewPaths } from "./views";

const ids = places.map((p) => p.id).sort();

describe("content", () => {
  it("draws a building and ranks a label for every place", () => {
    const town = drawTown();
    ids.forEach((id) => expect(town).toContain(`class="lot" data-p="${id}"`));
    expect([...labelPriority].sort()).toEqual(ids);
  });
  it("ends the career replay with every building standing", () => {
    expect(milestones.flatMap((m) => m.opens).sort()).toEqual(ids);
  });
  it("ends both tours at the post office", () => {
    Object.values(audiences).forEach((a) => expect(a.stops.at(-1)).toBe("contact"));
  });
  it("never publishes a phone number", () => {
    expect(JSON.stringify([projects, skills, places])).not.toMatch(/\+91|\b[6-9]\d{9}\b/);
  });
});

describe("views", () => {
  it("puts the first view on the home page and hides the one that is off", () => {
    expect(viewPaths("both", "map")).toEqual({ home: "map", map: "/", normal: "/normal" });
    expect(viewPaths("both", "normal")).toEqual({ home: "normal", map: "/map", normal: "/" });
    expect(viewPaths("map", "normal")).toEqual({ home: "map", map: "/", normal: null });
    expect(viewPaths("normal", "map")).toEqual({ home: "normal", map: null, normal: "/" });
  });
});

describe("skills and search", () => {
  it("links a skill to the projects that use it", () => {
    expect(projectsUsing("Google Maps").map((p) => p.slug)).toEqual(["mera-agent", "smart-attendance"]);
    expect(projectsUsing("Responsive UI")).toEqual([]);
  });
  it("finds places by skill, and by what is being learned", () => {
    expect(searchPlaces("docker").map((m) => m.place.id)).toEqual(["build"]);
    expect(searchPlaces("firebase").map((m) => m.place.id)).toContain("mera-agent");
    expect(searchPlaces("zzz")).toEqual([]);
    expect(searchPlaces(" ")).toHaveLength(places.length);
  });
});

describe("notification routing", () => {
  it("opens the exact screen", () => expect(routeFor({ type: "quiz", id: "42" })).toBe("/quiz/42"));
  it("sends unknown types home", () => {
    expect(routeFor({ type: "advert", id: "1" })).toBe("/home");
    expect(routeFor({ type: "toString", id: "1" })).toBe("/home");
  });
  it("shows a different handler for each app state", () => {
    const code = (["open", "background", "closed"] as const).map((s) => stepsFor("quiz", s)[1].code);
    expect(new Set(code).size).toBe(3);
  });
});

describe("contact form", () => {
  const good = { name: "A", email: "a@b.co", phone: "", message: "Hello there friend" };
  it("accepts a valid message without a phone number", () => expect(validate(good)).toEqual({}));
  it("explains each problem", () => {
    expect(Object.keys(validate({ name: " ", email: "a@b", phone: "12", message: "Hi" }))).toEqual(["name", "email", "phone", "message"]);
  });
});

it("turns a map position back into the same grid point", () => {
  const [x, y] = unproject(...project(9.4, 15.4));
  expect(x).toBeCloseTo(9.4);
  expect(y).toBeCloseTo(15.4);
});
