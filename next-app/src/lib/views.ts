import type { PlaceId } from "@/content/types";
import { first, show, type View } from "@/content/views";

/** The address of each view, or null when it is turned off. The first view lives at "/". */
export function viewPaths(show: "both" | View, first: View) {
  const home = show === "both" ? first : show;
  const path = (view: View) => (view === home ? "/" : show === "both" ? `/${view}` : null);
  return { home, map: path("map"), normal: path("normal") };
}

export const views = viewPaths(show, first);

/** The one-page summary. The normal view replaces it when that is on. */
export const summary = views.normal ? { href: views.normal, label: "Normal view" } : { href: "/quick", label: "Quick view" };

/** The same subject in the normal view. Its sections use the names of the places. */
export const normalSection = (place?: PlaceId | null) => `${views.normal}${place ? `#${place === "studio" ? "services" : place}` : ""}`;
