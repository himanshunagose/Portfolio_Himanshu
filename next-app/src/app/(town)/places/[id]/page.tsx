import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PlaceContent } from "@/components/PlaceContent";
import { placeById, places } from "@/content/places";
import { pageMeta } from "@/lib/site";
import { normalSection, views } from "@/lib/views";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => places.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = placeById((await params).id);
  return place ? pageMeta(place.name, place.description, `/places/${place.id}`) : {};
}

export default async function PlacePage({ params }: Props) {
  const place = placeById((await params).id);
  if (!place) notFound();
  if (!views.map) redirect(normalSection(place.id));
  const next = places[(places.indexOf(place) + 1) % places.length];
  return (
    <section className="plc">
      <p className="top">
        <Link href={views.map} scroll={false}>All places</Link>
        <Link href={`/places/${next.id}`} scroll={false}>Next: {next.name}</Link>
      </p>
      <h1 tabIndex={-1}>{place.name}</h1>
      <p className="kd">{place.kind}</p>
      <PlaceContent id={place.id} />
    </section>
  );
}
