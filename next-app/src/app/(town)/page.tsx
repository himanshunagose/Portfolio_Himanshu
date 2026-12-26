import type { Metadata } from "next";
import { HomePanel } from "@/components/HomePanel";
import { NormalView } from "@/components/normal/NormalView";
import { views } from "@/lib/views";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return views.home === "map" ? <HomePanel /> : <NormalView />;
}
