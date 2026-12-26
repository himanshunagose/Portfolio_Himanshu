import { education, experience, learning, projects, services, skills } from "@/content/portfolio";
import { places, type Place } from "@/content/places";
import type { PlaceId } from "@/content/types";

const itemsOf = (groups: { items: string[] }[]) => groups.flatMap((g) => g.items);

const extra: Partial<Record<PlaceId, string[]>> = {
  skills: itemsOf(skills),
  build: itemsOf(learning),
  services: itemsOf(services),
  studio: itemsOf(services),
  education: education.map((e) => `${e.degree}, ${e.school}`),
  career: experience.map((e) => e.role),
};

const wordsOf = (place: Place) => {
  const project = projects.find((p) => p.place === place.id);
  return [place.name, place.kind, ...(project ? [project.title, project.line, ...project.tech] : []), ...(extra[place.id] ?? [])];
};

export interface Match {
  place: Place;
  /** The words that matched. */
  reason: string;
}

export function searchPlaces(query: string): Match[] {
  const q = query.trim().toLowerCase();
  if (!q) return places.map((place) => ({ place, reason: place.kind }));
  return places.flatMap((place) => {
    const hit = wordsOf(place).find((w) => w.toLowerCase().includes(q));
    return hit ? [{ place, reason: hit === place.name ? place.kind : hit }] : [];
  });
}
