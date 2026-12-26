import { education, experience } from "@/content/portfolio";
import { ExternalLink } from "./ExternalLink";

export const Bullets = ({ items }: { items: string[] }) => <ul className="bl">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export const Jobs = () => (
  <ol className="job">
    {experience.map((e) => (
      <li key={e.from}>
        <b>{e.role}</b>
        <span>{e.site ? <ExternalLink href={e.site}>{e.org}</ExternalLink> : e.org}</span>
        <span>{e.from} – {e.to}</span>
        {e.points.length ? <Bullets items={e.points} /> : <p>{e.summary}</p>}
      </li>
    ))}
  </ol>
);

export const Degrees = () => (
  <ol className="job">
    {education.map((e) => (
      <li key={e.degree}><b>{e.degree}</b><span>{e.school}</span><span>{e.when}. {e.note}</span></li>
    ))}
  </ol>
);
