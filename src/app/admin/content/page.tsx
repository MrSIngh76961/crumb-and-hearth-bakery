import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ContentManager } from "@/components/admin/content/ContentManager";

export const metadata: Metadata = {
  title: "Content (CMS) | Admin",
};

export default function AdminContentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading CMS...</div>}>
      <ContentManager />
    </Suspense>
  );
}
