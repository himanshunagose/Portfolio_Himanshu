"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { audiences, placeById, type Audience } from "@/content/places";
import type { PlaceId } from "@/content/types";
import { audienceStore } from "@/lib/audience";

interface TownState {
  current: PlaceId | null;
  audience: Audience;
  setAudience: (a: Audience) => void;
  /** Buildings lit up by a skill or a search. */
  lit: ReadonlySet<PlaceId> | null;
  light: (ids: PlaceId[] | null, showAll?: boolean) => void;
  /** Goes up each time the whole town should come into view. */
  showAllRequest: number;
  tourStop: number | null;
  startTour: () => void;
  endTour: () => void;
  /** Index into the career milestones, or null when the replay is off. */
  replay: number | null;
  setReplay: (i: number | null) => void;
  metres: number;
  setMetres: (m: number) => void;
  letterStep: number;
  setLetterStep: (s: number) => void;
  /** True when the contact form should start with the project questions. */
  enquiry: boolean;
  setEnquiry: (on: boolean) => void;
}

const Context = createContext<TownState | null>(null);

export function useTown() {
  const state = useContext(Context);
  if (!state) throw new Error("useTown needs a TownProvider above it");
  return state;
}

export function TownProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = placeById(pathname.match(/^\/places\/([\w-]+)/)?.[1])?.id ?? null;
  const audience = useSyncExternalStore(audienceStore.subscribe, audienceStore.get, audienceStore.onServer);
  const [lit, setLit] = useState<ReadonlySet<PlaceId> | null>(null);
  const [showAllRequest, setShowAllRequest] = useState(0);
  const [touring, setTouring] = useState(false);
  const [replay, setReplay] = useState<number | null>(null);
  const [metres, setMetres] = useState(125);
  const [letterStep, setLetterStep] = useState(0);
  const [enquiry, setEnquiry] = useState(false);

  const stop = audiences[audience].stops.indexOf(current as PlaceId);

  /* Arriving somewhere new clears what belonged to the last place. */
  const [lastPlace, setLastPlace] = useState(current);
  if (lastPlace !== current) {
    setLastPlace(current);
    setLit(null);
    setReplay(null);
    setLetterStep(0);
    if (stop < 0) setTouring(false);
    if (lastPlace === "contact") setEnquiry(false);
  }

  const value: TownState = {
    current, audience, setAudience: audienceStore.set, lit, showAllRequest,
    light(ids, showAll) {
      setLit(ids && new Set(ids));
      if (showAll) setShowAllRequest((n) => n + 1);
    },
    tourStop: touring && stop >= 0 ? stop : null,
    startTour: () => setTouring(true),
    endTour: () => setTouring(false),
    replay, setReplay, metres, setMetres, letterStep, setLetterStep, enquiry, setEnquiry,
  };
  return <Context value={value}>{children}</Context>;
}
