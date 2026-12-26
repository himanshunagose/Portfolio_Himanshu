"use client";

import { ContactForm } from "./ContactForm";
import { useTown } from "./TownState";

export function TownContactForm() {
  return <ContactForm enquiry={useTown().enquiry} />;
}
