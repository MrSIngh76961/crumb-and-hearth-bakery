"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Clock, LogOut, Mail, MapPin, Phone, Shield } from "lucide-react";
import { MOCK_STAFF_MEMBERS } from "@/data/shared/staff";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { StaffLayout } from "@/components/staff/StaffLayout";

export default function StaffProfilePage() {
  const router = useRouter();
  const { staffMember, logoutStaff } = useBakeryStore();
  const active = staffMember ?? MOCK_STAFF_MEMBERS[0];

  return (
    <StaffLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-[#DCD4C8] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-4 border-b border-[#EFE5D8] pb-6">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#231B18] font-serif text-2xl font-bold text-[#D6A16D]">
              {active.initials}
            </span>
            <div>
              <h1 className="font-serif text-3xl text-[#231B18]">
                {active.name}
              </h1>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#C7855A]">
                {active.role}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 text-sm text-[#6E6259]">
            <p className="flex items-center gap-3 text-[#231B18]">
              <Mail className="h-4 w-4 text-[#C7855A]" />
              {active.email}
            </p>
            <p className="flex items-center gap-3 text-[#231B18]">
              <Phone className="h-4 w-4 text-[#C7855A]" />
              {active.phone}
            </p>
            <p className="flex items-center gap-3 text-[#231B18]">
              <Shield className="h-4 w-4 text-[#C7855A]" />
              Assigned Role: {active.role}
            </p>
            <p className="flex items-center gap-3 text-[#231B18]">
              <MapPin className="h-4 w-4 text-[#C7855A]" />
              {active.location}
            </p>
            <p className="flex items-center gap-3 text-[#231B18]">
              <Clock className="h-4 w-4 text-[#C7855A]" />
              {active.shift}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              logoutStaff();
              router.push("/staff/login");
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#b44332] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#993526] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout of Staff Terminal
          </button>
        </div>
      </div>
    </StaffLayout>
  );
}
