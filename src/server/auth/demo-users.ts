import type { UserRole } from "@prisma/client";
import type { SessionUser } from "./session";

export function isDemoAuthMode(): boolean {
  return !process.env.DATABASE_URL || process.env.DEMO_MODE === "true";
}

interface DemoUserRecord {
  id: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  role: UserRole;
  locationName: string | null;
  shiftLabel: string | null;
}

export const DEMO_USERS: DemoUserRecord[] = [
  {
    id: "demo-admin-1",
    email: "admin@crumbandhearth.com",
    password: "admin123",
    fullName: "Elena Vance",
    phone: "+91 98200 00001",
    role: "ADMIN",
    locationName: "All Locations",
    shiftLabel: "Executive",
  },
  {
    id: "demo-cust-1",
    email: "claire.beaumont@example.com",
    password: "bakery123",
    fullName: "Claire Beaumont",
    phone: "+91 98200 11223",
    role: "CUSTOMER",
    locationName: null,
    shiftLabel: null,
  },
  {
    id: "demo-staff-sarah",
    email: "sarah.wilson@crumbandhearth.com",
    password: "staff123",
    fullName: "Sarah Wilson",
    phone: "+1 (212) 555-0201",
    role: "KITCHEN_MANAGER",
    locationName: "The Hearth House · West Village",
    shiftLabel: "Morning Shift · 5:00 AM – 1:30 PM",
  },
  {
    id: "demo-staff-daniel",
    email: "daniel.brown@crumbandhearth.com",
    password: "staff123",
    fullName: "Daniel Brown",
    phone: "+1 (212) 555-0202",
    role: "HEAD_BAKER",
    locationName: "The Hearth House · West Village",
    shiftLabel: "Early Hearth · 3:30 AM – 12:00 PM",
  },
  {
    id: "demo-staff-emily",
    email: "emily.clark@crumbandhearth.com",
    password: "staff123",
    fullName: "Emily Clark",
    phone: "+1 (212) 555-0203",
    role: "PICKUP_COORDINATOR",
    locationName: "The Conservatory · SoHo",
    shiftLabel: "Day Counter · 7:00 AM – 3:30 PM",
  },
  {
    id: "demo-staff-michael",
    email: "michael.green@crumbandhearth.com",
    password: "staff123",
    fullName: "Michael Green",
    phone: "+1 (212) 555-0204",
    role: "DELIVERY_DISPATCHER",
    locationName: "All Manhattan Bakehouses",
    shiftLabel: "Dispatch Shift · 7:30 AM – 4:00 PM",
  },
  {
    id: "demo-staff-marcus",
    email: "marcus.kitchen@crumbandhearth.com",
    password: "staff123",
    fullName: "Marcus Bellini",
    phone: "+91 98200 00002",
    role: "KITCHEN_MANAGER",
    locationName: "The Hearth House",
    shiftLabel: "Morning Bake (05:30 – 14:00)",
  },
];

export function findDemoUser(
  email: string,
  password: string
): DemoUserRecord | null {
  const normalized = email.trim().toLowerCase();
  return (
    DEMO_USERS.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    ) ?? null
  );
}

export function toDemoSessionUser(u: DemoUserRecord): SessionUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    role: u.role,
    customerProfileId: u.role === "CUSTOMER" ? u.id : null,
    staffProfileId: u.role !== "CUSTOMER" && u.role !== "ADMIN" ? u.id : null,
    locationId: u.role !== "CUSTOMER" && u.role !== "ADMIN" ? "demo-loc-1" : null,
    locationName: u.locationName,
    employeeId: u.role !== "CUSTOMER" ? u.id.toUpperCase() : null,
    shiftLabel: u.shiftLabel,
    isOnDuty: true,
  };
}
