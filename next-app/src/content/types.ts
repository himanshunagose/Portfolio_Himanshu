export type PlaceId =
  | "about"
  | "mera-agent"
  | "edtech"
  | "attendance"
  | "career"
  | "studio"
  | "skills"
  | "build"
  | "education"
  | "grocery"
  | "skill-connect"
  | "services"
  | "contact";

export interface Link {
  label: string;
  href: string;
}

export interface Experience {
  role: string;
  org: string;
  site?: string;
  from: string;
  to: string;
  summary: string;
  points: string[];
}

export interface Education {
  degree: string;
  school: string;
  when: string;
  note: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Service {
  name: string;
  text: string;
  items: string[];
}

export interface Project {
  slug: string;
  /** The building that stands for this project. */
  place: PlaceId;
  title: string;
  kind: string;
  role: string;
  line: string;
  problem: string;
  did: string[];
  /** What the product does as a whole, built by the team. */
  product: string[];
  tech: string[];
  links: Link[];
  note?: string;
}
