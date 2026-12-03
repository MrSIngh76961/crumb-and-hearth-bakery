import {
  CustomerAccount,
  CustomerAddress,
  CustomerPreferences,
} from "@/types/panels";

export const MOCK_CUSTOMER: CustomerAccount = {
  id: "cust-1",
  firstName: "Claire",
  lastName: "Beaumont",
  email: "claire.beaumont@example.com",
  phone: "+1 (212) 555-0142",
  registeredAt: "March 12, 2025",
};

export const INITIAL_CUSTOMER_ADDRESSES: CustomerAddress[] = [
  {
    id: "addr-1",
    label: "Home",
    street: "218 West 10th Street",
    apartment: "Apt 3A",
    city: "New York",
    postalCode: "10014",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Work",
    street: "124 Mercer Street",
    apartment: "Studio 5",
    city: "New York",
    postalCode: "10012",
    isDefault: false,
  },
];

export const INITIAL_CUSTOMER_PREFERENCES: CustomerPreferences = {
  preferredBakeryId: "west-village",
  emailNotifications: true,
  orderNotifications: true,
  promotionalNewsletter: true,
};
