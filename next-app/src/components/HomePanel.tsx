"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { audiences, type Audience } from "@/content/places";
import { profile, projects } from "@/content/portfolio";
import { searchPlaces } from "@/lib/search";
import { ExternalLink } from "./ExternalLink";
import { summary } from "@/lib/views";
import { useTown } from "./TownState";

const live = projects.find((p) => p.slug === "mera-agent")!;

export function HomePanel() {
  const { audience, setAudience, light, startTour, setEnquiry } = useTown();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const found = searchPlaces(query);
  const searching = query.trim() !== "";
  const { line, stops } = audiences[audience];

  const search = (text: string) => {
    setQuery(text);
    light(text.trim() ? searchPlaces(text).map((m) => m.place.id) : null);
  };

  return (
    <section className="home">
      <div className="hi">
        <Image src="/images/portrait-2026-face.webp" width={360} height={406} alt="" priority />
        <h1 tabIndex={-1}>{profile.name}</h1>
      </div>
      <p className="big">{profile.headline}</p>
      <fieldset className="pick">
        <legend>What are you here for?</legend>
        {(Object.keys(audiences) as Audience[]).map((a) => (
          <label key={a}>
            <input type="radio" name="audience" checked={audience === a} onChange={() => setAudience(a)} />
            <span>{audiences[a].label}</span>
          </label>
        ))}
      </fieldset>
      <p className="go">
        <button type="button" className="b" onClick={() => { startTour(); router.push(`/places/${stops[0]}`, { scroll: false }); }}>Start the tour</button>
        {audience === "team" ? (
          <Link className="b2" href={summary.href}>{summary.label}</Link>
        ) : (
          <Link className="b2" href="/places/contact" scroll={false} onClick={() => setEnquiry(true)}>Describe your app</Link>
        )}
      </p>
      <p>{line}</p>
      <p className="live">
        <b>Mera Agent is live.</b>
        {live.links.map((l) => <ExternalLink key={l.href} href={l.href} context="listing for Mera Agent">{l.label}</ExternalLink>)}
      </p>
      <label className="se">
        <span>Search places and skills</span>
        <input
          type="search" placeholder="Try Firebase" autoComplete="off" value={query} onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && searching && found[0]) router.push(`/places/${found[0].place.id}`, { scroll: false }); }}
        />
      </label>
      <p className="none" role="status">
        {searching && (found.length ? `${found.length} ${found.length === 1 ? "place" : "places"} lit up on the map` : "Nothing in town matches that. Try Flutter, maps or REST.")}
      </p>
      <ul className="list">
        {found.map(({ place, reason }) => (
          <li key={place.id}><Link href={`/places/${place.id}`} scroll={false}><b>{place.name}</b><span>{reason}</span></Link></li>
        ))}
      </ul>
      <p className="go">
        <ExternalLink href={profile.resume}>Resume</ExternalLink>
        <Link href={summary.href}>{summary.label}</Link>
        <Link href="/places/contact" scroll={false}>Contact</Link>
      </p>
      <p className="fine">Two of my apps work with location, so this portfolio is a town. The town is imaginary. The work is not.</p>
    </section>
  );
}
