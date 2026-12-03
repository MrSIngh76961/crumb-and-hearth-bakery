"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2, Lock, Store, User } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";

export function SettingsManager() {
  const { showToast } = useToast();

  const [general, setGeneral] = useState({
    bakeryName: "Crumb & Hearth",
    tagline: "Freshly Baked, Always Made with Love.",
    contactEmail: "hello@crumbandhearth.com",
    contactPhone: "+1 (212) 555-0184",
    currency: "USD ($)",
    taxRate: "8.875",
  });

  const [notifications, setNotifications] = useState({
    newOrders: true,
    lowStock: true,
    dailySummary: false,
    guestInquiries: true,
  });

  const [profile, setProfile] = useState({
    name: "Henri Delacroix",
    email: "admin@crumbandhearth.com",
    role: "Master Boulanger & Admin",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    showToast({
      title: "Bakery settings saved",
      description: "General, currency, and tax preferences updated.",
      variant: "success",
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current || passwords.next.length < 6) {
      showToast({
        title: "Invalid password",
        description: "New password must be at least 6 characters.",
        variant: "error",
      });
      return;
    }
    if (passwords.next !== passwords.confirm) {
      showToast({
        title: "Passwords do not match",
        description: "Please confirm your new password.",
        variant: "error",
      });
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    showToast({
      title: "Password updated (Simulated)",
      description: "Admin password updated in frontend preview.",
      variant: "success",
    });
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1200px] space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
            Settings &amp; Configuration
          </h1>
          <p className="mt-1 text-sm text-[#85776E]">
            Manage bakery brand details, currency, tax rates, notifications, and
            admin profile.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* General, Brand, Contact, Currency & Tax */}
          <form
            onSubmit={handleSaveGeneral}
            className="space-y-6 rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 lg:col-span-7"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E5D8C8] pb-3">
              <Store className="h-4 w-4 text-[#C7855A]" />
              <h2 className="font-serif text-xl text-[#35251F]">
                General &amp; Brand Information
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Bakery Name
                </label>
                <input
                  type="text"
                  value={general.bakeryName}
                  onChange={(e) =>
                    setGeneral({ ...general, bakeryName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Tagline
                </label>
                <input
                  type="text"
                  value={general.tagline}
                  onChange={(e) =>
                    setGeneral({ ...general, tagline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={general.contactEmail}
                  onChange={(e) =>
                    setGeneral({ ...general, contactEmail: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={general.contactPhone}
                  onChange={(e) =>
                    setGeneral({ ...general, contactPhone: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Currency
                </label>
                <select
                  value={general.currency}
                  onChange={(e) =>
                    setGeneral({ ...general, currency: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                >
                  <option value="USD ($)">USD ($)</option>
                  <option value="EUR (€)">EUR (€)</option>
                  <option value="GBP (£)">GBP (£)</option>
                  <option value="INR (₹)">INR (₹)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                  Sales Tax Rate (%)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={general.taxRate}
                  onChange={(e) =>
                    setGeneral({ ...general, taxRate: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="border-t border-[#E5D8C8] pt-5">
              <div className="flex items-center gap-2.5 pb-3">
                <Bell className="h-4 w-4 text-[#C7855A]" />
                <h3 className="font-serif text-lg text-[#35251F]">
                  Notification Preferences
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    { key: "newOrders", label: "New Order Alerts" },
                    { key: "lowStock", label: "Low Stock Warnings" },
                    { key: "guestInquiries", label: "Guest Inquiries" },
                    { key: "dailySummary", label: "Daily Revenue Digest" },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-4 py-3 text-xs font-medium text-[#35251F]"
                  >
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={notifications[item.key]}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          [item.key]: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#4A3027]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#4A3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Store Settings
            </button>
          </form>

          {/* Right: Admin Profile + Password Change */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6">
              <div className="flex items-center gap-2.5 border-b border-[#E5D8C8] pb-3">
                <User className="h-4 w-4 text-[#C7855A]" />
                <h2 className="font-serif text-xl text-[#35251F]">
                  Admin Profile
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Role
                  </label>
                  <input
                    type="text"
                    value={profile.role}
                    onChange={(e) =>
                      setProfile({ ...profile, role: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    showToast({
                      title: "Profile updated",
                      description: profile.name,
                      variant: "success",
                    })
                  }
                  className="rounded-full border border-[#4A3027] px-5 py-2 text-xs font-semibold text-[#4A3027] hover:bg-[#4A3027] hover:text-[#F8F3EA] cursor-pointer"
                >
                  Update Profile
                </button>
              </div>
            </div>

            <form
              onSubmit={handlePasswordSubmit}
              className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6"
            >
              <div className="flex items-center gap-2.5 border-b border-[#E5D8C8] pb-3">
                <Lock className="h-4 w-4 text-[#C7855A]" />
                <h2 className="font-serif text-xl text-[#35251F]">
                  Change Password
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  value={passwords.current}
                  onChange={(e) =>
                    setPasswords({ ...passwords, current: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                />
                <input
                  type="password"
                  placeholder="New password (min 6 characters)"
                  value={passwords.next}
                  onChange={(e) =>
                    setPasswords({ ...passwords, next: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={passwords.confirm}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirm: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#4A3027] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
