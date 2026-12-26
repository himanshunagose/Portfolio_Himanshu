import Link from "next/link";
import type { PlaceId } from "@/content/types";
import { normalSection, views } from "@/lib/views";

/** Map / Normal. Shows nothing when only one view is turned on. */
export function ViewSwitch({ current, place }: { current?: "map" | "normal"; place?: PlaceId | null }) {
  if (!views.map || !views.normal) return null;
  return (
    <nav className="views" aria-label="Portfolio view">
      <Link href={place ? `/places/${place}` : views.map} aria-current={current === "map" ? "page" : undefined}>Map</Link>
      <Link href={normalSection(place)} aria-current={current === "normal" ? "page" : undefined}>Normal</Link>
    </nav>
  );
}
