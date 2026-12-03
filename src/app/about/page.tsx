import React from "react";
import type { Metadata } from "next";
import { AboutExperience } from "@/components/about/AboutExperience";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story behind Crumb & Hearth: our 14-year-old wild levain, stone-milled heritage grains, bakers, and neighborhood bakehouses.",
};

export default function AboutPage() {
  return <AboutExperience />;
}
