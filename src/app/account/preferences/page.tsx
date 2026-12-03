"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { LOCATIONS } from "@/data/locations";
import { AccountLayout } from "@/components/account/AccountLayout";

export default function AccountPreferencesPage() {
  const { preferences, updatePreferences } = useBakeryStore();
  const [form, setForm] = useState(preferences);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences(form);
  };

  return (
    <AccountLayout
      title="Preferences"
      subtitle="Choose your preferred bakehouse and manage notification settings."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6"
      >
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#4a3027]">
            Preferred Bakery Location
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LOCATIONS.map((loc) => (
              <label
                key={loc.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] p-4"
              >
                <input
                  type="radio"
                  name="preferredBakery"
                  checked={form.preferredBakeryId === loc.id}
                  onChange={() =>
                    setForm({ ...form, preferredBakeryId: loc.id })
                  }
                  className="mt-1 accent-[#4a3027]"
                />
                <div>
                  <p className="font-serif text-base font-semibold text-[#29221f]">
                    {loc.name}
                  </p>
                  <p className="text-xs text-[#6b5850]">
                    {loc.address}, {loc.cityStateZip}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-[#dfd2c1] pt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4a3027]">
            Communication &amp; Alerts
          </p>

          {(
            [
              {
                key: "orderNotifications",
                label: "Order Status Updates",
                desc: "Receive updates when your order is baking, ready for pickup, or out for delivery.",
              },
              {
                key: "emailNotifications",
                label: "Email Receipts & Confirmations",
                desc: "Send digital receipts and pickup instructions to your email.",
              },
              {
                key: "promotionalNewsletter",
                label: "The Morning Letter (Newsletter)",
                desc: "Seasonal tart drops, holiday pre-orders, and bakery invitations.",
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] p-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#29221f]">
                  {item.label}
                </p>
                <p className="text-xs text-[#6b5850]">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) =>
                  setForm({ ...form, [item.key]: e.target.checked })
                }
                className="h-5 w-5 accent-[#4a3027]"
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#4a3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3ea] hover:bg-[#c7855a] cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Save Preferences
        </button>
      </form>
    </AccountLayout>
  );
}
