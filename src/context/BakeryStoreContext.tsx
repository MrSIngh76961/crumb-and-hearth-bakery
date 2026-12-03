"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CustomerAccount,
  CustomerAddress,
  CustomerPreferences,
  SharedOrder,
  SharedOrderStatus,
  StaffMember,
  StaffRole,
} from "@/types/panels";
import {
  INITIAL_CUSTOMER_ADDRESSES,
  INITIAL_CUSTOMER_PREFERENCES,
  MOCK_CUSTOMER,
} from "@/data/shared/customers";
import { INITIAL_SHARED_ORDERS } from "@/data/shared/orders";
import { useToast } from "./ToastContext";
import {
  mapApiOrderToSharedOrder,
  toDbOrderStatus,
  type ApiOrderRecord,
} from "@/lib/mappers/orderMapper";

interface BakeryStoreContextValue {
  isHydrated: boolean;
  orders: SharedOrder[];
  customerLoggedIn: boolean;
  customer: CustomerAccount;
  addresses: CustomerAddress[];
  preferences: CustomerPreferences;
  staffMember: StaffMember | null;
  refreshFromServer: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: SharedOrderStatus) => void;
  assignOrderDriver: (orderId: string, driverName: string) => void;
  addSharedOrder: (order: SharedOrder) => void;
  loginCustomer: (email: string) => void;
  registerCustomer: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }) => void;
  logoutCustomer: () => Promise<void>;
  updateCustomerProfile: (data: Partial<CustomerAccount>) => void;
  addAddress: (address: Omit<CustomerAddress, "id">) => void;
  updateAddress: (id: string, address: Omit<CustomerAddress, "id">) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updatePreferences: (prefs: CustomerPreferences) => void;
  loginStaff: (staffIdOrEmail: string) => StaffMember | null;
  logoutStaff: () => Promise<void>;
}

const BakeryStoreContext = createContext<BakeryStoreContextValue | undefined>(
  undefined
);

function mapDbRoleToStaffRole(role: string): StaffRole {
  switch (role) {
    case "KITCHEN_MANAGER":
      return "Kitchen Manager";
    case "HEAD_BAKER":
      return "Baker";
    case "PICKUP_COORDINATOR":
      return "Counter Staff";
    case "DELIVERY_DISPATCHER":
      return "Delivery Coordinator";
    default:
      return "Kitchen Manager";
  }
}

export function BakeryStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { showToast } = useToast();
  const [isHydrated, setIsHydrated] = useState(false);
  const [orders, setOrders] = useState<SharedOrder[]>([]);
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);
  const [customer, setCustomer] = useState<CustomerAccount>(MOCK_CUSTOMER);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [preferences, setPreferences] = useState<CustomerPreferences>(
    INITIAL_CUSTOMER_PREFERENCES
  );
  const [staffMember, setStaffMember] = useState<StaffMember | null>(null);

  const refreshFromServer = useCallback(async () => {
    try {
      const meRes = await fetch("/api/v1/auth/me", { cache: "no-store" });
      if (!meRes.ok) {
        setIsHydrated(true);
        return;
      }
      const { user } = await meRes.json();

      if (!user) {
        setCustomerLoggedIn(false);
        setStaffMember(null);
        setOrders([]);
        setAddresses([]);
        setIsHydrated(true);
        return;
      }

      if (user.role === "CUSTOMER") {
        const [firstName, ...rest] = String(user.fullName || "").split(" ");
        setCustomerLoggedIn(true);
        setStaffMember(null);
        setCustomer({
          id: user.customerProfileId || user.id,
          firstName: firstName || "Guest",
          lastName: rest.join(" ") || "",
          email: user.email,
          phone: user.phone || "",
          registeredAt: "Active Member",
        });

        const [ordersRes, addrRes, prefsRes] = await Promise.all([
          fetch("/api/v1/account/orders", { cache: "no-store" }),
          fetch("/api/v1/account/addresses", { cache: "no-store" }),
          fetch("/api/v1/account/preferences", { cache: "no-store" }),
        ]);

        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setOrders(
            (data.orders as ApiOrderRecord[]).map(mapApiOrderToSharedOrder)
          );
        } else {
          setOrders((prev) => (prev.length ? prev : INITIAL_SHARED_ORDERS));
        }
        if (addrRes.ok) {
          const data = await addrRes.json();
          setAddresses(
            (data.addresses || []).map(
              (a: {
                id: string;
                label: string;
                streetLine1: string;
                streetLine2?: string | null;
                city: string;
                postalCode: string;
                isDefault: boolean;
              }) => ({
                id: a.id,
                label: (a.label === "Work" || a.label === "Other" ? a.label : "Home") as
                  | "Home"
                  | "Work"
                  | "Other",
                street: a.streetLine1,
                apartment: a.streetLine2 || undefined,
                city: a.city,
                postalCode: a.postalCode,
                isDefault: a.isDefault,
              })
            )
          );
        } else {
          setAddresses((prev) =>
            prev.length ? prev : INITIAL_CUSTOMER_ADDRESSES
          );
        }
        if (prefsRes.ok) {
          const data = await prefsRes.json();
          if (data.preferences) {
            setPreferences((prev) => ({
              ...prev,
              orderNotifications: Boolean(data.preferences.notifyOrderUpdates),
              promotionalNewsletter: Boolean(data.preferences.notifyPromotions),
              emailNotifications: Boolean(data.preferences.notifyWeeklyMenu),
            }));
          }
        }
      } else {
        setCustomerLoggedIn(false);
        const initials = String(user.fullName || "ST")
          .split(" ")
          .map((p: string) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        setStaffMember({
          id: user.id,
          name: user.fullName,
          email: user.email,
          phone: user.phone || "",
          role: mapDbRoleToStaffRole(user.role),
          location: user.locationName || "All Locations",
          shift: user.shiftLabel || "Active Shift",
          initials,
        });

        const ordersEndpoint =
          user.role === "ADMIN"
            ? "/api/v1/admin/orders"
            : "/api/v1/staff/orders";
        const ordersRes = await fetch(ordersEndpoint, { cache: "no-store" });
        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setOrders(
            (data.orders as ApiOrderRecord[]).map(mapApiOrderToSharedOrder)
          );
        } else {
          setOrders((prev) => (prev.length ? prev : INITIAL_SHARED_ORDERS));
        }
      }
    } catch (err) {
      console.error("[BakeryStore] Failed to hydrate from server:", err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshFromServer();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshFromServer]);

  const updateOrderStatus = useCallback(
    (orderId: string, status: SharedOrderStatus) => {
      void (async () => {
        try {
          const res = await fetch(`/api/v1/staff/orders/${orderId}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ toStatus: toDbOrderStatus(status) }),
          });
          const data = await res.json();
          if (!res.ok) {
            if (res.status >= 500) {
              setOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, status } : o))
              );
              showToast({
                title: "Order status updated (Demo)",
                description: `Order marked as ${status}.`,
                variant: "success",
              });
              return;
            }
            showToast({
              title: "Status update blocked",
              description: data?.error?.message || "Permission or transition denied.",
              variant: "error",
            });
            return;
          }
          const mapped = mapApiOrderToSharedOrder(data.order as ApiOrderRecord);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? mapped : o)));
          showToast({
            title: "Order status updated",
            description: `Order marked as ${status}.`,
            variant: "success",
          });
        } catch {
          showToast({
            title: "Network error",
            description: "Unable to update order status.",
            variant: "error",
          });
        }
      })();
    },
    [showToast]
  );

  const assignOrderDriver = useCallback(
    (orderId: string, driverName: string) => {
      void (async () => {
        try {
          const res = await fetch(`/api/v1/staff/orders/${orderId}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              toStatus: "OUT_FOR_DELIVERY",
              assignedDriverName: driverName,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            showToast({
              title: "Dispatch failed",
              description: data?.error?.message || "Could not assign driver.",
              variant: "error",
            });
            return;
          }
          const mapped = mapApiOrderToSharedOrder(data.order as ApiOrderRecord);
          setOrders((prev) => prev.map((o) => (o.id === orderId ? mapped : o)));
          showToast({
            title: "Driver assigned",
            description: `Assigned to ${driverName}.`,
            variant: "info",
          });
        } catch {
          showToast({
            title: "Network error",
            description: "Unable to assign driver.",
            variant: "error",
          });
        }
      })();
    },
    [showToast]
  );

  const addSharedOrder = useCallback((order: SharedOrder) => {
    setOrders((prev) => {
      const exists = prev.some(
        (o) => o.id === order.id || o.orderNumber === order.orderNumber
      );
      if (exists) return prev;
      return [order, ...prev];
    });
  }, []);

  const loginCustomer = useCallback(() => {
    void refreshFromServer();
    showToast({
      title: "Welcome back",
      description: "Signed in to your Crumb & Hearth account.",
      variant: "success",
    });
  }, [refreshFromServer, showToast]);

  const registerCustomer = useCallback(
    (data: { firstName: string }) => {
      void refreshFromServer();
      showToast({
        title: "Account created",
        description: `Welcome to Crumb & Hearth, ${data.firstName}!`,
        variant: "success",
      });
    },
    [refreshFromServer, showToast]
  );

  const logoutCustomer = useCallback(async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    setCustomerLoggedIn(false);
    setOrders([]);
    setAddresses([]);
    showToast({
      title: "Signed out",
      description: "Your basket items have been preserved.",
      variant: "info",
    });
  }, [showToast]);

  const updateCustomerProfile = useCallback(
    (data: Partial<CustomerAccount>) => {
      void (async () => {
        const fullName = [
          data.firstName ?? customer.firstName,
          data.lastName ?? customer.lastName,
        ]
          .filter(Boolean)
          .join(" ");
        const res = await fetch("/api/v1/account/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            phone: data.phone ?? customer.phone,
          }),
        });
        if (res.ok) {
          setCustomer((prev) => ({ ...prev, ...data }));
          showToast({
            title: "Profile updated",
            description: "Your account details have been saved.",
            variant: "success",
          });
        }
      })();
    },
    [customer.firstName, customer.lastName, customer.phone, showToast]
  );

  const addAddress = useCallback(
    (address: Omit<CustomerAddress, "id">) => {
      void (async () => {
        const res = await fetch("/api/v1/account/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: address.label,
            recipient: `${customer.firstName} ${customer.lastName}`.trim() || "Customer",
            phone: customer.phone || "+91 98200 00000",
            streetLine1: address.street,
            streetLine2: address.apartment,
            city: address.city,
            state: "MH",
            postalCode: address.postalCode,
            isDefault: address.isDefault,
          }),
        });
        if (res.ok) {
          await refreshFromServer();
          showToast({ title: "Address added", variant: "success" });
        }
      })();
    },
    [customer.firstName, customer.lastName, customer.phone, refreshFromServer, showToast]
  );

  const updateAddress = useCallback(
    (id: string, address: Omit<CustomerAddress, "id">) => {
      void (async () => {
        const res = await fetch(`/api/v1/account/addresses/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: address.label,
            streetLine1: address.street,
            streetLine2: address.apartment,
            city: address.city,
            postalCode: address.postalCode,
            isDefault: address.isDefault,
          }),
        });
        if (res.ok) {
          await refreshFromServer();
          showToast({ title: "Address updated", variant: "success" });
        }
      })();
    },
    [refreshFromServer, showToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      void (async () => {
        const res = await fetch(`/api/v1/account/addresses/${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setAddresses((prev) => prev.filter((a) => a.id !== id));
          showToast({ title: "Address removed", variant: "info" });
        }
      })();
    },
    [showToast]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      void (async () => {
        const res = await fetch(`/api/v1/account/addresses/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDefault: true }),
        });
        if (res.ok) {
          await refreshFromServer();
          showToast({ title: "Default address updated", variant: "success" });
        }
      })();
    },
    [refreshFromServer, showToast]
  );

  const updatePreferences = useCallback(
    (prefs: CustomerPreferences) => {
      void (async () => {
        const res = await fetch("/api/v1/account/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            notifyOrderUpdates: prefs.orderNotifications,
            notifyPromotions: prefs.promotionalNewsletter,
            notifyWeeklyMenu: prefs.emailNotifications,
          }),
        });
        if (res.ok) {
          setPreferences(prefs);
          showToast({
            title: "Preferences saved",
            description: "Your bakery preferences have been updated.",
            variant: "success",
          });
        }
      })();
    },
    [showToast]
  );

  const loginStaff = useCallback(() => {
    void refreshFromServer();
    showToast({
      title: "Staff session started",
      description: "Signed in to Staff & Kitchen Portal.",
      variant: "success",
    });
    return staffMember;
  }, [refreshFromServer, showToast, staffMember]);

  const logoutStaff = useCallback(async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    setStaffMember(null);
    setOrders([]);
    showToast({ title: "Staff signed out", variant: "info" });
  }, [showToast]);

  const value = useMemo<BakeryStoreContextValue>(
    () => ({
      isHydrated,
      orders,
      customerLoggedIn,
      customer,
      addresses,
      preferences,
      staffMember,
      refreshFromServer,
      updateOrderStatus,
      assignOrderDriver,
      addSharedOrder,
      loginCustomer,
      registerCustomer,
      logoutCustomer,
      updateCustomerProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      updatePreferences,
      loginStaff,
      logoutStaff,
    }),
    [
      isHydrated,
      orders,
      customerLoggedIn,
      customer,
      addresses,
      preferences,
      staffMember,
      refreshFromServer,
      updateOrderStatus,
      assignOrderDriver,
      addSharedOrder,
      loginCustomer,
      registerCustomer,
      logoutCustomer,
      updateCustomerProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      updatePreferences,
      loginStaff,
      logoutStaff,
    ]
  );

  return (
    <BakeryStoreContext.Provider value={value}>
      {children}
    </BakeryStoreContext.Provider>
  );
}

export function useBakeryStore() {
  const ctx = useContext(BakeryStoreContext);
  if (!ctx) {
    throw new Error("useBakeryStore must be used within a BakeryStoreProvider");
  }
  return ctx;
}
