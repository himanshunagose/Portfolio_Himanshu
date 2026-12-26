import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { Degrees, Jobs } from "@/components/Records";
import { ThemeToggle } from "@/components/ThemeToggle";
import { learning, profile, projects, services, skills } from "@/content/portfolio";
import { pageMeta } from "@/lib/site";
import { views } from "@/lib/views";

export const metadata: Metadata = pageMeta("Quick view", `${profile.name}: projects, experience, skills and contact on one page.`, "/quick");

const Row = ({ title, children }: { title: string; children: ReactNode }) => <section className="qr"><h2>{title}</h2><div>{children}</div></section>;

const Groups = ({ of }: { of: { name: string; items: string[] }[] }) => (
  <dl className="qs">{of.map((g) => <div key={g.name}><dt>{g.name}</dt><dd>{g.items.join(", ")}</dd></div>)}</dl>
);

/** Only used when the normal view is turned off. */
export default function QuickView() {
  if (views.normal) redirect(views.normal);
  return (
    <main className="quick">
      <div className="bar"><Link className="b" href="/">Open the map</Link><ThemeToggle /></div>
      <header>
        <Image src="/images/portrait-2026.webp" width={900} height={1098} alt="Portrait of Himanshu Nagose" priority />
        <div>
          <h1>{profile.name}</h1>
          <p className="big">{profile.intro}</p>
          <p className="go">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <ExternalLink href={profile.resume}>Resume</ExternalLink>
            <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
            <ExternalLink href={profile.github}>GitHub</ExternalLink>
          </p>
        </div>
      </header>
      <Row title="Projects">
        <ul className="qp">
          {projects.map((p) => (
            <li key={p.slug}>
              <h3>{p.title}</h3>
              <p>{p.line}</p>
              <p className="mu">{p.tech.join(", ")}</p>
              <p className="go">
                <Link href={`/projects/${p.slug}`}>Case study<span className="vh"> of {p.title}</span></Link>
                {p.links.map((l) => <ExternalLink key={l.href} href={l.href} context={`for ${p.title}`}>{l.label}</ExternalLink>)}
              </p>
            </li>
          ))}
        </ul>
      </Row>
      <Row title="Experience"><Jobs /></Row>
      <Row title="Skills"><Groups of={[...skills, { name: "Still learning", items: learning.flatMap((g) => g.items) }]} /></Row>
      <Row title="Services"><Groups of={services} /></Row>
      <Row title="Education"><Degrees /></Row>
      <p className="go"><Link className="b" href="/places/contact">Send a message</Link><Link href="/">Open the map</Link></p>
    </main>
  );
}
