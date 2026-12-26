import type { MetadataRoute } from "next";
import { places } from "@/content/places";
import { projects } from "@/content/portfolio";
import { SITE_URL } from "@/lib/site";
import { summary, views } from "@/lib/views";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set(["/", summary.href, views.map ?? "/", ...projects.map((p) => `/projects/${p.slug}`), ...(views.map ? places.map((p) => `/places/${p.id}`) : [])]);
  return [...paths].map((path) => ({ url: SITE_URL + (path === "/" ? "" : path) }));
}
