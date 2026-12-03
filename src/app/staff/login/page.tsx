"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, Wheat } from "lucide-react";
import { MOCK_STAFF_MEMBERS } from "@/data/shared/staff";
import { useBakeryStore } from "@/context/BakeryStoreContext";

export default function StaffLoginPage() {
  const router = useRouter();
  const { loginStaff } = useBakeryStore();
  const [email, setEmail] = useState(MOCK_STAFF_MEMBERS[0].email);
  const [password, setPassword] = useState("staff123");
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const doStaffLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
          rememberMe,
          portal: "staff",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Invalid staff credentials.");
        return;
      }
      loginStaff(loginEmail.trim());
      router.push("/staff/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void doStaffLogin(email, password);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#231B18] px-5 py-12 text-[#F4F1EA]">
      <Image
        src="https://images.unsplash.com/photo-1782177676949-f4af85ae4ff2?q=85&w=1920&auto=format&fit=crop"
        alt="Crumb & Hearth artisan bakery"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#1B1310]/85 via-[#231B18]/80 to-[#18110E]/90" />
      <div className="relative z-10 w-full max-w-2xl space-y-6 rounded-2xl border border-white/15 bg-[#2D231F]/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C7855A] text-[#231B18]">
            <Wheat className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-serif text-2xl text-[#F4F1EA]">
              Crumb &amp; Hearth · Staff Portal
            </h1>
            <p className="text-xs text-[#D6A16D]">
              Frontend operational demonstration — select a sample role or sign
              in below.
            </p>
          </div>
        </div>

        {/* One-Click Role Accounts */}
        <div>
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
            >
              {error}
            </p>
          )}
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
            Quick Role Sign-In (Local Dev Seed)
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {MOCK_STAFF_MEMBERS.map((member) => (
              <button
                key={member.id}
                type="button"
                disabled={submitting}
                onClick={() => void doStaffLogin(member.email, "staff123")}
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-[#231B18] p-3.5 text-left transition-colors hover:border-[#C7855A] disabled:opacity-60 cursor-pointer"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C7855A] text-xs font-bold text-[#231B18]">
                  {member.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {member.name}
                  </p>
                  <p className="text-xs text-[#D6A16D]">{member.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 border-t border-white/10 pt-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-white/80">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#231B18] py-2.5 pl-9 pr-3 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-white/80">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#231B18] py-2.5 pl-9 pr-3 text-sm text-white"
                />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-white/70">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-[#C7855A]"
            />
            Remember this terminal
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C7855A] py-3 text-xs font-bold uppercase tracking-wider text-[#231B18] hover:bg-[#D6A16D] cursor-pointer"
          >
            Enter Staff Workspace <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
