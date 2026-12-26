import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { learning, profile, projects, services } from "@/content/portfolio";
import type { PlaceId } from "@/content/types";
import { TownContactForm } from "./TownContactForm";
import { CareerReplay } from "./demos/CareerReplay";
import { NotificationFlowOnMap } from "./demos/NotificationFlow";
import { RadiusCheckOnMap } from "./demos/RadiusCheck";
import { SkillPickerOnMap } from "./demos/SkillPicker";
import { StoreScreens } from "./demos/StoreScreens";
import { EnquiryLink } from "./EnquiryLink";
import { ExternalLink } from "./ExternalLink";
import { Bullets, Degrees, Jobs } from "./Records";

function ProjectPlace({ place, hint, children }: { place: PlaceId; hint?: string; children?: ReactNode }) {
  const p = projects.find((x) => x.place === place)!;
  return (
    <>
      <p className="big">{p.line}</p>
      {hint && <p>{hint}</p>}
      {children}
      <p>{p.problem}</p>
      <p className="go">
        <Link className="b" href={`/projects/${p.slug}`}>Read the case study</Link>
        {p.links.map((l) => <ExternalLink key={l.href} href={l.href} context={`for ${p.title}`}>{l.label}</ExternalLink>)}
      </p>
    </>
  );
}

const content: Record<PlaceId, () => ReactNode> = {
  about: () => (
    <>
      <div className="who">
        <Image src="/images/portrait-2026.webp" width={900} height={1098} alt="Portrait of Himanshu Nagose" />
        <p className="big">{profile.about[1]}</p>
      </div>
      <p>{profile.about[0]}</p>
      <p>{profile.about[2]}</p>
    </>
  ),
  "mera-agent": () => <ProjectPlace place="mera-agent"><StoreScreens /></ProjectPlace>,
  edtech: () => <ProjectPlace place="edtech" hint="Follow one notification from the server to the exact screen."><NotificationFlowOnMap /></ProjectPlace>,
  attendance: () => <ProjectPlace place="attendance" hint="Drag the person on the map in and out of the green circle, or use the slider."><RadiusCheckOnMap /></ProjectPlace>,
  career: () => (
    <>
      <p className="big">Follow the dashed route: university, then freelance work, then a full-time job.</p>
      <CareerReplay />
      <Jobs />
    </>
  ),
  studio: () => (
    <>
      <p className="big">I worked as an independent Flutter developer from October 2023 to October 2024.</p>
      <h2>What I can take on</h2>
      <Bullets items={services.flatMap((s) => s.items)} />
      <h2>What to put in your first message</h2>
      <ol className="bl num">
        <li>What the app should do, and who will use it</li>
        <li>Android, iOS or both</li>
        <li>Any design, API or existing code</li>
        <li>Your deadline</li>
      </ol>
      <p className="go"><EnquiryLink /><Link href="/places/services" scroll={false}>See services in detail</Link></p>
    </>
  ),
  skills: () => <SkillPickerOnMap />,
  build: () => (
    <>
      <p className="big">Not finished yet, so it is not in the library.</p>
      {learning.map((g) => <div key={g.name}><h2>{g.name}</h2><p>{g.items.join(", ")}</p></div>)}
      <p>I am studying these alongside work and my M.Tech. I do not claim production experience with them.</p>
    </>
  ),
  education: () => <Degrees />,
  grocery: () => <ProjectPlace place="grocery" />,
  "skill-connect": () => <ProjectPlace place="skill-connect" />,
  services: () => (
    <>
      {services.map((s) => <div key={s.name}><h2>{s.name}</h2><p>{s.text}</p><Bullets items={s.items} /></div>)}
      <p className="go"><EnquiryLink /></p>
    </>
  ),
  contact: () => (
    <>
      <p className="go">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        <ExternalLink href={profile.github}>GitHub</ExternalLink>
      </p>
      <TownContactForm />
    </>
  ),
};

export const PlaceContent = ({ id }: { id: PlaceId }) => content[id]();
