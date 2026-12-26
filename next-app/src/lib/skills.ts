import { projects } from "@/content/portfolio";

/** Plain-language skills that a project's tech list spells differently. */
const alsoUsedIn: Record<string, string[]> = {
  "Android and iOS": ["mera-agent"],
  "Push and local notifications": ["edtech-mobile-app"],
  "Session management": ["edtech-mobile-app"],
};

/** The projects that can prove a skill. */
export const projectsUsing = (skill: string) =>
  projects.filter((p) => p.tech.includes(skill) || alsoUsedIn[skill]?.includes(p.slug));
