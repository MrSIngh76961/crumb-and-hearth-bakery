export type ProductCategory =
  | "Artisan Breads"
  | "Croissants & Pastries"
  | "Cakes"
  | "Cookies"
  | "Desserts"
  | "Beverages";

export type AvailabilityStatus =
  | "Available Today"
  | "Limited Batch"
  | "Pre-Order Only"
  | "Sold Out";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  shortDescription: string;
  description: string;
  image: string;
  alt: string;
  availability: AvailabilityStatus;
  featured?: boolean;
  bestSeller?: boolean;
  freshlyBaked?: boolean;
  weightOrSize: string;
  ingredients: string[];
  allergens: string[];
  dietaryTags?: string[];
  bakeTime?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BakeryLocation {
  id: string;
  name: string;
  subtitle: string;
  address: string;
  cityStateZip: string;
  phone: string;
  email: string;
  hours: {
    days: string;
    time: string;
  }[];
  image: string;
  alt: string;
  mapEmbedUrl: string;
  directionsUrl: string;
  highlights: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  location: string;
  rating: number;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  specialty: string;
}

export interface BakingStep {
  step: string;
  title: string;
  duration: string;
  description: string;
}

export type FulfillmentType = "pickup" | "delivery";

export interface OrderDetails {
  fulfillment: FulfillmentType;
  pickupLocationId: string;
  deliveryAddress: {
    street: string;
    apartment?: string;
    city: string;
    postalCode: string;
    instructions?: string;
  };
  scheduledDate: string;
  scheduledTime: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  orderNotes?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error";
}
