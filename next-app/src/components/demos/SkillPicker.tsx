"use client";

import Link from "next/link";
import { useState } from "react";
import { skills } from "@/content/portfolio";
import type { PlaceId } from "@/content/types";
import { projectsUsing } from "@/lib/skills";
import { useTown } from "../TownState";

/** On the map, a skill lights up the buildings that use it. */
export function SkillPickerOnMap() {
  const { light } = useTown();
  return <SkillPicker heading="h2" hint="Choose a skill to light up the projects that use it." base="/places/" onChoose={(places) => light(places, true)} />;
}

export const SkillPickerAlone = () => <SkillPicker heading="h3" hint="Choose a skill to see the projects that use it." base="#" />;

interface Props {
  heading: "h2" | "h3";
  hint: string;
  /** What comes before the place id in a project link. */
  base: string;
  onChoose?: (places: PlaceId[] | null) => void;
}

function SkillPicker({ heading: Heading, hint, base, onChoose }: Props) {
  const [chosen, setChosen] = useState<string | null>(null);
  const users = chosen ? projectsUsing(chosen) : [];

  const choose = (skill: string) => {
    const next = skill === chosen ? null : skill;
    setChosen(next);
    onChoose?.(next === null ? null : projectsUsing(next).map((p) => p.place));
  };

  return (
    <div className="skills">
      <div className="skills-side">
        <p>{hint}</p>
        <div className="res" role="status">
          {chosen && (
            <>
              <p><b>{chosen}</b> is used in {users.length} {users.length === 1 ? "project" : "projects"}:</p>
              <p className="go">{users.map((p) => <Link key={p.slug} href={`${base}${p.place}`} scroll={base === "#"}>{p.title}</Link>)}</p>
            </>
          )}
        </div>
      </div>
      <div className="skills-groups">
        {skills.map((group) => (
          <div key={group.name}>
            <Heading>{group.name}</Heading>
            <ul className="sk">
              {group.items.map((s) => (
                <li key={s}>{projectsUsing(s).length ? <button type="button" aria-pressed={s === chosen} onClick={() => choose(s)}>{s}</button> : <span>{s}</span>}</li>
              ))}
            </ul>
          </div>
        ))}
        <p className="fine">Skills without a button come from day-to-day work rather than one project here.</p>
      </div>
    </div>
  );
}
