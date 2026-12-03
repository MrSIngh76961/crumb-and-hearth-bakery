import React from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/account/LoginForm";

export const metadata: Metadata = {
  title: "Customer Login",
};

export default function AccountLoginPage() {
  return (
    <section className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <LoginForm />
    </section>
  );
}
