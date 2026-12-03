export type SharedOrderStatus =
  | "New"
  | "Accepted"
  | "Preparing"
  | "Ready"
  | "Out for Delivery"
  | "Completed"
  | "Cancelled";

export interface SharedOrderItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  price: number;
}

export interface SharedOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: "Pickup" | "Delivery";
  pickupLocation?: string;
  deliveryAddress?: string;
  receivedTime: string;
  requiredTime: string;
  scheduledDate: string;
  dateGroup: "Today" | "Yesterday" | "Earlier";
  priority: "Normal" | "Urgent";
  items: SharedOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: SharedOrderStatus;
  specialInstructions?: string;
  allergyNotes?: string;
  assignedStaff?: string;
  assignedDriver?: string;
  paymentMethod: string;
}

export interface CustomerAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  street: string;
  apartment?: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface CustomerPreferences {
  preferredBakeryId: string;
  emailNotifications: boolean;
  orderNotifications: boolean;
  promotionalNewsletter: boolean;
}

export interface CustomerAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registeredAt: string;
}

export type StaffRole =
  | "Kitchen Manager"
  | "Baker"
  | "Counter Staff"
  | "Delivery Coordinator";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  location: string;
  shift: string;
  initials: string;
}
