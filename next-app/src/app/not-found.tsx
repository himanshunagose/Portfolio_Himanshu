import Link from "next/link";
import { summary, views } from "@/lib/views";

export default function NotFound() {
  return (
    <main className="lost">
      <h1>This road does not go anywhere</h1>
      <p>There is no page at this address.</p>
      <p className="go">{views.map && <Link className="b" href={views.map}>Back to town</Link>}<Link className={views.map ? undefined : "b"} href={summary.href}>{views.map ? summary.label : "Back to the portfolio"}</Link></p>
    </main>
  );
}
