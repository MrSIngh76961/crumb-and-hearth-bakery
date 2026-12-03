"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { MOCK_STAFF_MEMBERS } from "@/data/shared/staff";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffMember } from "@/types/panels";

interface StaffHeaderProps {
  staff: StaffMember;
  onOpenMobileMenu: () => void;
}

export function StaffHeader({ staff, onOpenMobileMenu }: StaffHeaderProps) {
  const router = useRouter();
  const { loginStaff, logoutStaff } = useBakeryStore();

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-[#DCD4C8] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open staff menu"
          className="rounded-xl border border-[#DCD4C8] p-2.5 text-[#231B18] lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#C7855A]">
            {staff.location}
          </p>
          <p className="text-sm font-semibold text-[#231B18]">
            {staff.name} · {staff.role}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Demo Role Switcher */}
        <label htmlFor="staff-role-switcher" className="sr-only">
          Switch demo staff role
        </label>
        <select
          id="staff-role-switcher"
          value={staff.id}
          onChange={(e) => loginStaff(e.target.value)}
          className="hidden rounded-xl border border-[#DCD4C8] bg-[#F4F1EA] px-3 py-2 text-xs font-semibold text-[#231B18] sm:block"
        >
          {MOCK_STAFF_MEMBERS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.role})
            </option>
          ))}
        </select>

        <Link
          href="/staff/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#231B18] text-xs font-bold text-[#F4F1EA]"
        >
          {staff.initials}
        </Link>

        <button
          type="button"
          onClick={async () => {
            await logoutStaff();
            router.push("/staff/login");
            router.refresh();
          }}
          aria-label="Logout staff"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD4C8] px-3 py-2 text-xs font-semibold text-[#231B18] hover:border-[#b44332] hover:text-[#b44332] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
