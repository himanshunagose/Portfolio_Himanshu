"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { milestones, places } from "@/content/places";
import { TownController } from "@/town/controller";
import { drawTown } from "@/town/drawing";
import { summary, views } from "@/lib/views";
import { ThemeToggle } from "./ThemeToggle";
import { TourBar } from "./TourBar";
import { ViewSwitch } from "./ViewSwitch";
import { TownProvider, useTown } from "./TownState";

const town = { __html: drawTown() };

export function TownShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  /* The normal view is the home page when it comes first. */
  if (pathname === "/" && views.home === "normal") return children;
  return (
    <TownProvider>
      <Shell>{children}</Shell>
    </TownProvider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { current, lit, showAllRequest, tourStop, replay, metres, setMetres, letterStep } = useTown();
  const router = useRouter();
  const pathname = usePathname();
  const map = useRef<HTMLDivElement>(null);
  const camera = useRef<SVGGElement>(null);
  const panel = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const controller = useRef<TownController | null>(null);
  const [ready, setReady] = useState(false);
  /* The sheet is expanded for one page only, so remember which. */
  const [tallOn, setTallOn] = useState<string | null>(null);
  const tall = tallOn === pathname;

  useEffect(() => {
    const c = new TownController(
      { map: map.current!, camera: camera.current!, panel: panel.current!, pins: [...pins.current!.children] as HTMLElement[] },
      { open: (id) => router.push(`/places/${id}`, { scroll: false }), metres: setMetres },
    );
    controller.current = c;
    const frame = requestAnimationFrame(() => setReady(true));
    if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_E2E) Object.assign(window, { town: c });
    return () => {
      cancelAnimationFrame(frame);
      c.destroy();
      controller.current = null;
    };
  }, [router, setMetres]);

  useEffect(() => controller.current?.visit(current), [current]);
  useEffect(() => controller.current?.light(lit), [lit]);
  useEffect(() => {
    if (showAllRequest) controller.current?.showAll();
  }, [showAllRequest]);
  useEffect(() => controller.current?.setPerson(metres), [metres]);
  useEffect(() => controller.current?.setLetter(letterStep), [letterStep]);
  useEffect(() => {
    controller.current?.built(replay === null ? null : new Set(milestones.slice(0, replay + 1).flatMap((m) => m.opens)));
  }, [replay]);

  /* After moving to another place, keyboard and screen reader users start at its heading. */
  const seen = useRef(pathname);
  useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    scroller.current!.scrollTop = 0;
    scroller.current!.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div
      className="app" data-at={current ?? "town"} data-ready={ready || undefined} data-tall={tall || undefined}
      data-lit={lit ? "" : undefined} data-touring={tourStop !== null ? "" : undefined} data-inside={metres <= 100 ? "" : undefined} data-replay={replay ?? undefined}
    >
      <Link className="skip" href={summary.href}>Skip the map, open the {summary.label.toLowerCase()}</Link>
      <div
        ref={map} className="map" tabIndex={0} role="application"
        aria-label="Map of an imaginary town. Drag or use the arrow keys to move, plus and minus to zoom. Every place is also in the list."
      >
        <svg aria-hidden="true">
          <g ref={camera} className="cam" dangerouslySetInnerHTML={town} suppressHydrationWarning />
        </svg>
      </div>
      <div ref={pins} className="pins" aria-hidden="true">
        {places.map((p) => (
          <Link key={p.id} className="pin" href={`/places/${p.id}`} scroll={false} prefetch={false} data-p={p.id} data-on={p.id === current || undefined} title={p.name} tabIndex={-1}>
            <svg viewBox="0 0 20 20"><path d={p.icon} /></svg>
            <span>{p.name}</span>
          </Link>
        ))}
      </div>
      <div className="zoom" role="group" aria-label="Map controls">
        <button type="button" aria-label="Zoom in" onClick={() => controller.current?.zoom(1.35)}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => controller.current?.zoom(0.74)}>−</button>
        <ThemeToggle />
      </div>
      <ViewSwitch current="map" place={current} />
      <main ref={panel} className="panel">
        <SheetHandle tall={tall} onChange={(open) => setTallOn(open ? pathname : null)} />
        <TourBar />
        <div ref={scroller} className="scr">{children}</div>
      </main>
    </div>
  );
}

/** On small screens the panel is a sheet. Tap or drag the handle to resize it. */
function SheetHandle({ tall, onChange }: { tall: boolean; onChange: (tall: boolean) => void }) {
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  return (
    <button
      type="button" className="grab" aria-expanded={tall} aria-label={tall ? "Collapse panel" : "Expand panel"}
      onPointerDown={(e) => {
        start.current = e.clientY;
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null || dragged.current || Math.abs(e.clientY - start.current) < 24) return;
        dragged.current = true;
        onChange(e.clientY < start.current);
      }}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      onClick={() => {
        if (!dragged.current) onChange(!tall);
        dragged.current = false;
      }}
    />
  );
}
