"use client";

import { useRouter } from "next/navigation";
import { audiences, placeById } from "@/content/places";
import { useTown } from "./TownState";

export function TourBar() {
  const { audience, tourStop, endTour } = useTown();
  const router = useRouter();
  if (tourStop === null) return null;
  const { stops } = audiences[audience];
  const next = stops[tourStop + 1];
  const go = (id: string) => router.push(`/places/${id}`, { scroll: false });
  return (
    <div className="tour" role="group" aria-label="Guided tour">
      <p>
        <b>Tour stop {tourStop + 1} of {stops.length}</b>
        <button type="button" onClick={endTour}>End tour</button>
      </p>
      <div className="seg" aria-hidden="true">{stops.map((s, i) => <i key={s} data-done={i <= tourStop || undefined} />)}</div>
      <div className="tb">
        <button type="button" disabled={!tourStop} onClick={() => go(stops[tourStop - 1])}>Back</button>
        <button type="button" className="b" onClick={() => (next ? go(next) : endTour())}>
          {next ? `Next: ${next === "career" ? "My experience" : placeById(next)!.name}` : "Finish"}
        </button>
      </div>
    </div>
  );
}
