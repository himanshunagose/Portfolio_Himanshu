import type { Metadata } from "next";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://himanshunagose-portfolio.netlify.app";

export const pageMeta = (title: string, description: string, path: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "Himanshu Nagose", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "A small illustrated town where every building is part of the portfolio" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
});
