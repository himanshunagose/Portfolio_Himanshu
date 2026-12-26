import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { learning, profile, projects, services } from "@/content/portfolio";
import type { PlaceId } from "@/content/types";
import { views } from "@/lib/views";
import { ContactForm } from "../ContactForm";
import { NotificationFlowAlone } from "../demos/NotificationFlow";
import { RadiusCheckAlone } from "../demos/RadiusCheck";
import { SkillPickerAlone } from "../demos/SkillPicker";
import { ExternalLink } from "../ExternalLink";
import { Phone } from "../Phone";
import { Degrees, Jobs } from "../Records";
import { ThemeToggle } from "../ThemeToggle";
import { ViewSwitch } from "../ViewSwitch";

const project = (place: PlaceId) => projects.find((p) => p.place === place)!;
const live = project("mera-agent");

const sections = [
  { href: "#mera-agent", label: "Work" },
  { href: "#career", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

/** Title, one line, technology and links for a project. */
function Intro({ place, children }: { place: PlaceId; children?: ReactNode }) {
  const p = project(place);
  return (
    <div className="n-intro">
      <h2>{p.title}</h2>
      <p className="n-lead">{p.line}</p>
      {children}
      <p className="n-tech">{p.tech.join(", ")}</p>
      <p className="go">
        <Link className="b" href={`/projects/${p.slug}`}>Case study<span className="vh"> of {p.title}</span></Link>
        {p.links.map((l) => <ExternalLink key={l.href} href={l.href} context={`for ${p.title}`}>{l.label}</ExternalLink>)}
      </p>
    </div>
  );
}

/** The whole portfolio as one page. Section ids match the places on the map. */
export function NormalView() {
  return (
    <div className="normal">
      <header className="n-bar">
        <a className="n-name" href="#top">{profile.name}</a>
        <nav aria-label="Sections">{sections.map((s) => <a key={s.href} href={s.href}>{s.label}</a>)}</nav>
        <ViewSwitch current="normal" />
        <ThemeToggle />
      </header>
      <main>
        <section className="n-hero" id="top">
          <div className="n-hero-t">
            <h1>I build Flutter apps for Android and iOS</h1>
            <p className="n-lead">I am {profile.name}, a Flutter developer in {profile.location}. 3 years of combined experience: 2+ years full time, 1 year freelance.</p>
            <p className="go">
              <a className="b" href="#mera-agent">See my work</a>
              <ExternalLink className="b2" href={profile.resume}>Resume</ExternalLink>
            </p>
          </div>
          <Image src="/images/portrait-2026-wide.webp" width={1180} height={1194} alt="Portrait of Himanshu Nagose" priority />
        </section>

        <section className="n-mera" id="mera-agent">
          <Intro place="mera-agent"><p>{live.problem}</p></Intro>
          <div className="n-phones">
            <Phone><Image src="/images/mera-agent-details.webp" width={440} height={950} alt="Mera Agent matched property details" /></Phone>
            <Phone><Image src="/images/mera-agent-match.webp" width={440} height={950} alt="Mera Agent match list with two properties in Bhopal" /></Phone>
            <Phone><Image src="/images/mera-agent-languages.webp" width={440} height={950} alt="Mera Agent language picker with ten languages" /></Phone>
          </div>
        </section>

        <section className="n-edtech" id="edtech">
          <Intro place="edtech"><p>Tap a notification on the phone and follow it to the exact screen.</p></Intro>
          <NotificationFlowAlone />
        </section>

        <section className="n-att" id="attendance">
          <Intro place="attendance"><p>Move the slider. Punch in only works inside the green circle.</p></Intro>
          <RadiusCheckAlone />
        </section>

        <section className="n-more" aria-labelledby="more">
          <h2 id="more">More source code</h2>
          <ul>
            {(["grocery", "skill-connect"] as const).map(project).map((p) => (
              <li key={p.slug} id={p.place}>
                <h3>{p.title}</h3>
                <div><p>{p.line}</p><p className="n-tech">{p.tech.join(", ")}</p></div>
                <p className="go">
                  <Link href={`/projects/${p.slug}`}>Case study<span className="vh"> of {p.title}</span></Link>
                  {p.links.map((l) => <ExternalLink key={l.href} href={l.href} context={`for ${p.title}`}>GitHub</ExternalLink>)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="n-career" id="career">
          <h2>Experience</h2>
          <Jobs />
        </section>

        <section className="n-skills" id="skills">
          <h2>Skills</h2>
          <SkillPickerAlone />
          <div className="n-learn" id="build">
            <h3>Still learning</h3>
            <p>{learning.flatMap((g) => g.items).join(", ")}</p>
          </div>
        </section>

        <section className="n-services" id="services">
          <h2>What I can do for you</h2>
          {services.map((s) => (
            <div key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </section>

        <section className="n-about" id="about">
          <div>
            <h2>About me</h2>
            {profile.about.map((text) => <p key={text}>{text}</p>)}
          </div>
          <div id="education">
            <h2>Education</h2>
            <Degrees />
          </div>
        </section>

        {views.map && (
          <section className="n-town">
            <Image className="for-light" src="/images/town-light.webp" width={1600} height={800} alt="" />
            <Image className="for-dark" src="/images/town-dark.webp" width={1600} height={800} alt="" />
            <div>
              <h2>Same portfolio, as a town</h2>
              <p>Two of my apps work with maps, so I also built this portfolio as one.</p>
              <p className="go"><Link className="b" href={views.map}>Explore the map</Link></p>
            </div>
          </section>
        )}

        <section className="n-contact" id="contact">
          <div>
            <h2>Write to me</h2>
            <p className="n-lead">About a job, or an app you need built.</p>
            <ul>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink></li>
              <li><ExternalLink href={profile.github}>GitHub</ExternalLink></li>
              <li><ExternalLink href={profile.resume}>Resume (PDF)</ExternalLink></li>
            </ul>
          </div>
          <ContactForm />
        </section>
      </main>
      <footer className="n-foot"><p>{profile.name}, {profile.role}. {profile.location}.</p><a href="#top">Back to top</a></footer>
    </div>
  );
}
