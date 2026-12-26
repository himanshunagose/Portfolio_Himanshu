import type { ReactNode } from "react";

export function ExternalLink({ href, context, className, children }: { href: string; context?: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="vh"> {context ? `${context} ` : ""}(opens in a new tab)</span>
    </a>
  );
}
