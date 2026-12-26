"use client";

import { useEffect, useState } from "react";
import { milestones } from "@/content/places";
import { useTown } from "../TownState";

const LAST = milestones.length - 1;
const PACE = 2200;

/** Builds the town again from 2021, one dated milestone at a time. */
export function CareerReplay() {
  const { replay, setReplay } = useTown();
  const [playing, setPlaying] = useState(false);
  const at = replay ?? LAST;
  const { when, title, text } = milestones[at];
  const paused = replay !== null && at < LAST;
  const running = playing && paused;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setReplay(at + 1), PACE);
    return () => clearTimeout(timer);
  }, [running, at, setReplay]);

  const toggle = () => {
    if (running) return setPlaying(false);
    setPlaying(true);
    if (!paused) setReplay(0);
  };

  return (
    <div className="replay">
      <div className="replay-h">
        <h2>Watch the town being built</h2>
        <button type="button" className="b" onClick={toggle}>{running ? "Pause" : paused ? "Continue" : "Play"}</button>
      </div>
      <input
        type="range" min={0} max={LAST} value={at} aria-label="Career timeline" aria-valuetext={`${when}: ${title}`}
        onChange={(e) => { setPlaying(false); setReplay(+e.target.value); }}
      />
      <div className="replay-t" aria-hidden="true"><span>2021</span><span>Today</span></div>
      <p aria-live="polite"><b>{when}: {title}.</b> {text}</p>
    </div>
  );
}
