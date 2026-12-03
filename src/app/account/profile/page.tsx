import React from "react";
import type { Metadata } from "next";
import { AccountLayout } from "@/components/account/AccountLayout";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function AccountProfilePage() {
  return (
    <AccountLayout
      title="Profile & Security"
      subtitle="Update your contact details and manage your account password."
    >
      <ProfileForm />
    </AccountLayout>
  );
}
