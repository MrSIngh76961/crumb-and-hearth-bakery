import { StaffMember } from "@/types/panels";

export const MOCK_STAFF_MEMBERS: StaffMember[] = [
  {
    id: "staff-sarah",
    name: "Sarah Wilson",
    email: "sarah.wilson@crumbandhearth.com",
    phone: "+1 (212) 555-0201",
    role: "Kitchen Manager",
    location: "The Hearth House · West Village",
    shift: "Morning Shift · 5:00 AM – 1:30 PM",
    initials: "SW",
  },
  {
    id: "staff-daniel",
    name: "Daniel Brown",
    email: "daniel.brown@crumbandhearth.com",
    phone: "+1 (212) 555-0202",
    role: "Baker",
    location: "The Hearth House · West Village",
    shift: "Early Hearth · 3:30 AM – 12:00 PM",
    initials: "DB",
  },
  {
    id: "staff-emily",
    name: "Emily Clark",
    email: "emily.clark@crumbandhearth.com",
    phone: "+1 (212) 555-0203",
    role: "Counter Staff",
    location: "The Conservatory · SoHo",
    shift: "Day Counter · 7:00 AM – 3:30 PM",
    initials: "EC",
  },
  {
    id: "staff-michael",
    name: "Michael Green",
    email: "michael.green@crumbandhearth.com",
    phone: "+1 (212) 555-0204",
    role: "Delivery Coordinator",
    location: "All Manhattan Bakehouses",
    shift: "Dispatch Shift · 7:30 AM – 4:00 PM",
    initials: "MG",
  },
];

export const MOCK_DELIVERY_DRIVERS = [
  "Michael Green",
  "Liam Foster",
  "Carlos Mendez",
];
