import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { NotificationFlowAlone } from "@/components/demos/NotificationFlow";
import { RadiusCheckAlone } from "@/components/demos/RadiusCheck";
import { StoreScreens } from "@/components/demos/StoreScreens";
import { ExternalLink } from "@/components/ExternalLink";
import { Bullets } from "@/components/Records";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ViewSwitch } from "@/components/ViewSwitch";
import { projects } from "@/content/portfolio";
import { pageMeta } from "@/lib/site";
import { normalSection, views } from "@/lib/views";

interface Props {
  params: Promise<{ slug: string }>;
}

const demos: Record<string, ComponentType> = {
  "mera-agent": StoreScreens,
  "edtech-mobile-app": NotificationFlowAlone,
  "smart-attendance": RadiusCheckAlone,
};

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((x) => x.slug === slug);
  return project ? pageMeta(`${project.title} case study`, project.line, `/projects/${slug}`) : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const previous = projects[(index + projects.length - 1) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const Demo = demos[slug];
  return (
    <main className="case">
      <div className="bar">
        {views.map && views.normal ? <div className="back"><span>Back to</span><ViewSwitch place={p.place} /></div>
          : <Link className="b" href={views.map ? `/places/${p.place}` : normalSection(p.place)}>{views.map ? "Back to the map" : "Back"}</Link>}
        <ThemeToggle />
      </div>
      <header><h1>{p.title}</h1><p>{p.line}</p></header>
      <div className="case-b" data-plain={Demo ? undefined : ""}>
        {Demo && <div><Demo /></div>}
        <div className="case-t">
          <section><h2>The problem</h2><p>{p.problem}</p></section>
          <section><h2>My role</h2><p>{p.role}</p></section>
          <section><h2>What I worked on</h2><Bullets items={p.did} /></section>
          {p.product.length > 0 && <section><h2>What the product does</h2><p className="mu">Overall product capabilities, built by the team</p><Bullets items={p.product} /></section>}
          <section><h2>Technology</h2><p>{p.tech.join(", ")}</p></section>
          {p.note && <p className="mu">{p.note}</p>}
          {p.links.length > 0 && <p className="go">{p.links.map((l) => <ExternalLink key={l.href} href={l.href} context={`for ${p.title}`}>{l.label}</ExternalLink>)}</p>}
        </div>
      </div>
      <nav className="go nx" aria-label="More projects"><Link href={`/projects/${previous.slug}`}>Previous: {previous.title}</Link><Link href={`/projects/${next.slug}`}>Next: {next.title}</Link></nav>
    </main>
  );
}
