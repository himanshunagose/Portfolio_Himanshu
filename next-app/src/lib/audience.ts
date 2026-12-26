import type { Audience } from "@/content/places";

const KEY = "audience";
const listeners = new Set<() => void>();
const isAudience = (v: string | null): v is Audience => v === "team" || v === "client";
let value: Audience | undefined;

/** A link like /?for=client opens the client version. After that the choice is remembered. */
function read(): Audience {
  const fromLink = new URLSearchParams(location.search).get("for");
  if (isAudience(fromLink)) return fromLink;
  try {
    const saved = localStorage.getItem(KEY);
    if (isAudience(saved)) return saved;
  } catch {
    /* Storage can be blocked. The default still works. */
  }
  return "team";
}

export const audienceStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => (value ??= read()),
  onServer: (): Audience => "team",
  set(next: Audience) {
    value = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* Same as above. */
    }
    listeners.forEach((l) => l());
  },
};
