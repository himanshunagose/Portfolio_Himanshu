import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NormalView } from "@/components/normal/NormalView";
import { profile } from "@/content/portfolio";
import { pageMeta } from "@/lib/site";
import { views } from "@/lib/views";

export const metadata: Metadata = pageMeta("Work, experience and contact", profile.intro, views.normal ?? "/");

export default function NormalPage() {
  if (views.normal !== "/normal") redirect("/");
  return <NormalView />;
}
