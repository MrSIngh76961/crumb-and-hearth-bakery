import React from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/account/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function AccountRegisterPage() {
  return (
    <section className="mx-auto max-w-xl px-5 py-16 sm:py-20">
      <RegisterForm />
    </section>
  );
}
