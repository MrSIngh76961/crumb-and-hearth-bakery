"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { useBakeryStore } from "@/context/BakeryStoreContext";
import { useToast } from "@/context/ToastContext";

export function ProfileForm() {
  const { customer, updateCustomerProfile } = useBakeryStore();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email,
    phone: customer.phone,
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return;
    updateCustomerProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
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
        variant: "error",
      });
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    showToast({
      title: "Password updated (Simulated)",
      description: "Your password has been updated in this preview.",
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6"
      >
        <h2 className="font-serif text-2xl text-[#29221f]">
          Personal Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#29221f]">
              First Name
            </label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#29221f]">
              Last Name
            </label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#29221f]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#29221f]">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#4a3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3ea] hover:bg-[#c7855a] cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Save Changes
        </button>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-[#dfd2c1] bg-[#fcf9f3] p-6"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#c7855a]" />
          <h2 className="font-serif text-2xl text-[#29221f]">
            Change Password
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.current}
            onChange={(e) =>
              setPasswords({ ...passwords, current: e.target.value })
            }
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="New password"
            value={passwords.next}
            onChange={(e) =>
              setPasswords({ ...passwords, next: e.target.value })
            }
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirm}
            onChange={(e) =>
              setPasswords({ ...passwords, confirm: e.target.value })
            }
            className="w-full rounded-xl border border-[#dfd2c1] bg-[#f8f3ea] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          className="rounded-full border border-[#4a3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4a3027] hover:bg-[#4a3027] hover:text-[#f8f3ea] cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
