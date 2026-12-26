import type { ReactNode } from "react";
import { TownShell } from "@/components/TownShell";
import { views } from "@/lib/views";

/** The map lives in this layout, so it stays on screen while places change. */
export default function TownLayout({ children }: { children: ReactNode }) {
  return views.map ? <TownShell>{children}</TownShell> : children;
}
