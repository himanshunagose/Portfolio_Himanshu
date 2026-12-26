import type { PlaceId } from "./types";

export interface Place {
  id: PlaceId;
  name: string;
  kind: string;
  /** Grid position of the label: x, y and height. */
  at: [number, number, number];
  /** Path of a 20 x 20 line icon, used when there is no room for the name. */
  icon: string;
  description: string;
}

/** In the order of the list. `labelPriority` below decides who gets a full label first. */
export const places: Place[] = [
  { id: "about", name: "Himanshu's office", kind: "About me", at: [9.4, 9.4, 5], icon: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3.5 17.5c.8-4 12.2-4 13 0", description: "Who Himanshu Nagose is: a Flutter developer in Bhopal, India." },
  { id: "mera-agent", name: "Mera Agent", kind: "Case study, live on both stores", at: [14.7, 8.5, 5.2], icon: "M3 9.5 10 3l7 6.5M5 8.5V17h10V8.5", description: "Mera Agent, a property broker app live on Google Play and the App Store." },
  { id: "edtech", name: "EdTech campus", kind: "Case study with a notification demo", at: [15.2, 15.2, 3.9], icon: "M1.5 8 10 4l8.5 4L10 12zM5 10v4c2 2 8 2 10 0v-4", description: "How a push notification opens the exact lesson, quiz or assignment." },
  { id: "attendance", name: "Smart Attendance", kind: "Case study with a live radius demo", at: [9.4, 15.4, 2.8], icon: "M10 18s6-5.5 6-10a6 6 0 0 0-12 0c0 4.5 6 10 6 10M10 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4", description: "GPS attendance that only accepts a punch-in from inside the office radius." },
  { id: "career", name: "Innovativebiz Technologies", kind: "Experience, 2023 to now", at: [21, 15.2, 3.1], icon: "M2.5 7h15v10h-15zM7 7V4h6v3", description: "Flutter experience: full time since October 2024, freelance before that." },
  { id: "studio", name: "Freelance studio", kind: "Start a project with me", at: [14.9, 3.2, 1.9], icon: "M4 4h12v9H4zM2 16h16", description: "Start a Flutter project with Himanshu Nagose." },
  { id: "skills", name: "The library", kind: "Skills, and where I used them", at: [9.3, 3.2, 2.6], icon: "M10 5c-2-1.5-5-1.5-7-1v12c2-.5 5-.5 7 1 2-1.5 5-1.5 7-1V4c-2-.5-5-.5-7 1v12", description: "Flutter skills, linked to the projects that use them." },
  { id: "build", name: "Construction site", kind: "What I am still learning", at: [20.7, 3.4, 3.3], icon: "M3 17h14M6 17l3-13h2l3 13M7.5 11h5", description: "What Himanshu is learning now, kept apart from working skills." },
  { id: "education", name: "University", kind: "Education", at: [3.2, 9, 2.7], icon: "M2.5 8 10 3l7.5 5zM5 8v7M10 8v7M15 8v7M2.5 17h15", description: "M.Tech in progress and B.Tech in Computer Science, Bhopal." },
  { id: "grocery", name: "Grocery market", kind: "Project with source", at: [3.3, 15.3, 1.3], icon: "M2.5 8h15l-2 9h-11zM6 8l3-5M14 8l-3-5", description: "A food and grocery ordering flow in Flutter, with source code." },
  { id: "skill-connect", name: "Skill Connect workshop", kind: "Project with source", at: [21, 9.2, 2.2], icon: "M8 12l4-4M9 6l2-2a3.5 3.5 0 0 1 5 5l-2 2M11 14l-2 2a3.5 3.5 0 0 1-5-5l2-2", description: "A front-end job matching app in Flutter, with source code." },
  { id: "services", name: "Services depot", kind: "What you can hire me for", at: [15.2, 20.6, 1.7], icon: "M3 6l7-3 7 3v8l-7 3-7-3zM3 6l7 3 7-3M10 9v8", description: "Flutter development services: build, connect and improve." },
  { id: "contact", name: "Post office", kind: "Contact", at: [9.2, 21, 1.9], icon: "M2.5 5h15v10h-15zM2.5 5l7.5 6 7.5-6", description: "Contact Himanshu Nagose about a job or a Flutter project." },
];

export const labelPriority: PlaceId[] = ["mera-agent", "about", "attendance", "edtech", "career", "contact", "studio", "skills", "services", "education", "build", "grocery", "skill-connect"];

export const placeById = (id: string | null | undefined) => places.find((p) => p.id === id);

/** Who the visitor is changes the first screen, the tour and the enquiry text. */
export type Audience = "team" | "client";

export const audiences: Record<Audience, { label: string; line: string; stops: PlaceId[] }> = {
  team: { label: "Hire for a team", line: "The tour covers my live app, two technical demos and my experience.", stops: ["mera-agent", "edtech", "attendance", "career", "contact"] },
  client: { label: "Get an app built", line: "The tour covers a live app, what I can take on and how to start.", stops: ["mera-agent", "attendance", "services", "studio", "contact"] },
};

/** Only dates that can be checked: the resume, and public GitHub repository dates. */
export interface Milestone {
  when: string;
  title: string;
  text: string;
  opens: PlaceId[];
}

export const milestones: Milestone[] = [
  { when: "2021", title: "B.Tech begins", text: "Computer Science at Sagar Institute, Bhopal.", opens: ["education"] },
  { when: "Oct 2023", title: "First freelance work", text: "Started building Flutter apps independently.", opens: ["studio", "about"] },
  { when: "Oct 2024", title: "Full-time job", text: "Joined Innovativebiz Technologies as a Flutter Developer.", opens: ["career"] },
  { when: "2025", title: "M.Tech begins", text: "Finished B.Tech and started an M.Tech alongside the job. Two projects went public on GitHub at the end of the year.", opens: ["build", "grocery", "skill-connect"] },
  { when: "May 2026", title: "Smart Attendance", text: "Published the GPS attendance app on GitHub.", opens: ["attendance"] },
  { when: "Today", title: "The whole town", text: "Mera Agent is live on Google Play and the App Store.", opens: ["mera-agent", "edtech", "skills", "services", "contact"] },
];
