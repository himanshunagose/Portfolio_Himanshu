import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HomePanel } from "@/components/HomePanel";
import { profile } from "@/content/portfolio";
import { pageMeta } from "@/lib/site";
import { views } from "@/lib/views";

export const metadata: Metadata = pageMeta("Map", `${profile.name}'s portfolio as a small town you can explore.`, views.map ?? "/");

export default function MapPage() {
  if (views.map !== "/map") redirect("/");
  return <HomePanel />;
}
