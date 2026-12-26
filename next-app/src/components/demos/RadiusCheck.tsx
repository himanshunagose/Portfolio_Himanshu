"use client";

import { useState } from "react";
import { useTown } from "../TownState";

/** On the map, the slider and the person in the street move together. */
export function RadiusCheckOnMap() {
  const { metres, setMetres } = useTown();
  return <RadiusCheck metres={metres} onChange={setMetres} />;
}

export function RadiusCheckAlone() {
  const [metres, setMetres] = useState(125);
  return <RadiusCheck metres={metres} onChange={setMetres} />;
}

function RadiusCheck({ metres, onChange }: { metres: number; onChange: (m: number) => void }) {
  const [punched, setPunched] = useState(false);
  const inside = metres <= 100;
  if (punched && !inside) setPunched(false);
  const x = 160 + metres * 0.7;
  return (
    <div className="demo geo" data-inside={inside || undefined}>
      <svg viewBox="0 0 320 240" role="img" aria-label={`Employee ${metres} metres from the office, ${inside ? "inside" : "outside"} the 100 metre radius`}>
        <g className="streets"><path d="M0 62H320M0 176H320M74 0V240M236 0V240M0 118L320 96M150 0L172 240" /></g>
        <circle className="zone" cx="160" cy="120" r="70" />
        <rect className="office" x="151" y="111" width="18" height="18" rx="4" />
        <line className="ray" x1="160" y1="120" x2={x} y2="120" />
        <circle className="me" cx={x} cy="120" r="9" />
      </svg>
      <label>
        Distance from office <output>{metres} m</output>
        <input type="range" min="0" max="200" value={metres} onChange={(e) => onChange(+e.target.value)} aria-label="Distance from office in metres" />
      </label>
      <button type="button" className="punch" disabled={!inside} onClick={() => setPunched(true)}>
        {!inside ? "Outside the radius" : punched ? "Punched in" : "Punch in"}
      </button>
      <p className="demo-note">Illustration of the 100 m radius check</p>
    </div>
  );
}
