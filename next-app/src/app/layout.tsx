import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/portfolio";
import { SITE_URL, pageMeta } from "@/lib/site";
import "@/styles/base.css";
import "@/styles/town.css";
import "@/styles/panel.css";
import "@/styles/demos.css";
import "@/styles/pages.css";
import "@/styles/normal.css";

const font = DM_Sans({ subsets: ["latin"], variable: "--font", axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMeta(`${profile.name}, Flutter Developer`, profile.intro, "/"),
  title: { default: `${profile.name}, Flutter Developer`, template: `%s | ${profile.name}` },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#2f8fd0" }, { media: "(prefers-color-scheme: dark)", color: "#0b1630" }],
};

/* Runs before paint so the saved theme never flashes. */
const restoreTheme = `try{var t=localStorage.getItem("theme");if(t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: SITE_URL,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bhopal", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={font.variable} suppressHydrationWarning>
      {/* These stay out of the head: Netlify adds a comment there, and React then fails to match the elements in it. */}
      <body>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {children}
      </body>
    </html>
  );
}
