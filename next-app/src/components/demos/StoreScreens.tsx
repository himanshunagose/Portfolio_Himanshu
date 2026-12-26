"use client";

import Image from "next/image";
import { useState } from "react";
import { Phone } from "../Phone";

/* To add a screen, put a 440 x 950 image in public/images and list it here. */
const screens = [
  { name: "Match", file: "match", alt: "Mera Agent global match list with two properties in Bhopal" },
  { name: "Details", file: "details", alt: "Mera Agent matched property details" },
  { name: "Languages", file: "languages", alt: "Mera Agent language picker with ten languages" },
];

export function StoreScreens() {
  const [shown, setShown] = useState(0);
  return (
    <div className="demo">
      <Phone>
        <Image src={`/images/mera-agent-${screens[shown].file}.webp`} width={440} height={950} alt={screens[shown].alt} />
      </Phone>
      <div className="seg-ctl" role="group" aria-label="Mera Agent screens">
        {screens.map((s, i) => <button key={s.file} type="button" aria-pressed={i === shown} onClick={() => setShown(i)}>{s.name}</button>)}
      </div>
      <p className="demo-note">Screens from the store listings</p>
    </div>
  );
}
