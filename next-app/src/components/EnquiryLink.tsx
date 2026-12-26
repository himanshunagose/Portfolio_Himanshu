"use client";

import Link from "next/link";
import { useTown } from "./TownState";

export function EnquiryLink() {
  const { setEnquiry } = useTown();
  return <Link className="b" href="/places/contact" scroll={false} onClick={() => setEnquiry(true)}>Write a project enquiry</Link>;
}
