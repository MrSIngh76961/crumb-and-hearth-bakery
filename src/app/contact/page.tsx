import React from "react";
import type { Metadata } from "next";
import { ContactExperience } from "@/components/contact/ContactExperience";

export const metadata: Metadata = {
  title: "Contact & Locations",
  description:
    "Visit Crumb & Hearth in West Village or SoHo, view daily bakehouse hours, get directions, or reach out for custom cakes and catering.",
};

export default function ContactPage() {
  return <ContactExperience />;
}
