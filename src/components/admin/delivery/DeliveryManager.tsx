"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Plus, Store, Trash2, Truck } from "lucide-react";
import {
  DeliveryPickupConfig,
  INITIAL_DELIVERY_CONFIG,
} from "@/data/admin/modules";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/components/admin/AdminLayout";

export function DeliveryManager() {
  const { showToast } = useToast();
  const [config, setConfig] = useState<DeliveryPickupConfig>(
    INITIAL_DELIVERY_CONFIG
  );
  const [newSlot, setNewSlot] = useState("");

  const handleAddSlot = () => {
    const trimmed = newSlot.trim();
    if (!trimmed) return;
    setConfig((prev) => ({
      ...prev,
      timeSlots: [
        ...prev.timeSlots,
        { id: `ts-${Date.now()}`, label: trimmed, enabled: true },
      ],
    }));
    setNewSlot("");
    showToast({ title: "Time slot added", description: trimmed, variant: "success" });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast({
      title: "Fulfillment settings saved",
      description: "Delivery fees, radius, and pickup windows updated.",
      variant: "success",
    });
  };

  return (
    <AdminLayout>
      <form
        onSubmit={handleSave}
        className="mx-auto max-w-[1200px] space-y-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl text-[#35251F] sm:text-4xl">
              Delivery &amp; Pickup
            </h1>
            <p className="mt-1 text-sm text-[#85776E]">
              Configure fulfillment methods, delivery charges, free thresholds,
              radius, and time slots.
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#4A3027] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F8F3EA] hover:bg-[#C7855A] sm:self-auto cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Save Configuration
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Fulfillment Toggles & Delivery Rules */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6">
              <h2 className="font-serif text-xl text-[#35251F]">
                Fulfillment Methods
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] p-4">
                  <div className="flex items-center gap-3">
                    <Store className="h-5 w-5 text-[#C7855A]" />
                    <div>
                      <p className="text-sm font-semibold text-[#35251F]">
                        Bakery Pickup
                      </p>
                      <p className="text-[11px] text-[#85776E]">
                        Counter pickup at bakehouses
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.pickupEnabled}
                    onChange={(e) =>
                      setConfig({ ...config, pickupEnabled: e.target.checked })
                    }
                    className="h-5 w-5 accent-[#4A3027]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] p-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-[#C7855A]" />
                    <div>
                      <p className="text-sm font-semibold text-[#35251F]">
                        Home Delivery
                      </p>
                      <p className="text-[11px] text-[#85776E]">
                        Local courier delivery
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.deliveryEnabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        deliveryEnabled: e.target.checked,
                      })
                    }
                    className="h-5 w-5 accent-[#4A3027]"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6">
              <h2 className="font-serif text-xl text-[#35251F]">
                Delivery Charges &amp; Limits
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Delivery Charge ($)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={config.deliveryCharge}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        deliveryCharge: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Free Delivery Threshold ($)
                  </label>
                  <input
                    type="number"
                    value={config.freeDeliveryThreshold}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        freeDeliveryThreshold: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Delivery Radius (km)
                  </label>
                  <input
                    type="number"
                    value={config.deliveryRadiusKm}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        deliveryRadiusKm: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Minimum Order Amount ($)
                  </label>
                  <input
                    type="number"
                    value={config.minimumOrderAmount}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        minimumOrderAmount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#35251F]">
                    Estimated Delivery Time
                  </label>
                  <input
                    type="text"
                    value={config.estimatedDeliveryMinutes}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        estimatedDeliveryMinutes: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Available Time Slots */}
          <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFCF7] p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#E5D8C8] pb-3">
              <h2 className="font-serif text-xl text-[#35251F]">
                Available Time Slots
              </h2>
              <Clock className="h-4 w-4 text-[#C7855A]" />
            </div>

            <div className="mt-4 space-y-2.5">
              {config.timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-4 py-2.5 text-xs"
                >
                  <label className="flex cursor-pointer items-center gap-2.5 font-medium text-[#35251F]">
                    <input
                      type="checkbox"
                      checked={slot.enabled}
                      onChange={() =>
                        setConfig((prev) => ({
                          ...prev,
                          timeSlots: prev.timeSlots.map((s) =>
                            s.id === slot.id ? { ...s, enabled: !s.enabled } : s
                          ),
                        }))
                      }
                      className="accent-[#4A3027]"
                    />
                    {slot.label}
                  </label>
                  <button
                    type="button"
                    aria-label={`Remove slot ${slot.label}`}
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        timeSlots: prev.timeSlots.filter(
                          (s) => s.id !== slot.id
                        ),
                      }))
                    }
                    className="text-[#85776E] hover:text-[#b44332] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="e.g. 5:00 PM – 6:30 PM"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="flex-1 rounded-xl border border-[#E5D8C8] bg-[#F8F3EA] px-3 py-2 text-xs focus:border-[#C7855A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-xl bg-[#4A3027] px-3.5 py-2 text-xs font-semibold text-[#F8F3EA] hover:bg-[#C7855A] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}
