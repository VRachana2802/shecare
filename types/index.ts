// types/index.ts
import { User, Profile, EmergencyContact, SosAlert, Trip, Ride, Product, Order, Notification } from "@prisma/client";

export type UserWithProfile = User & {
  profile: Profile | null;
  emergencyContacts: EmergencyContact[];
};

export type SosAlertWithUser = SosAlert & {
  user: Pick<User, "id" | "name" | "email" | "phone" | "image">;
};

export type TripWithUpdates = Trip & {
  locationUpdates: { latitude: number; longitude: number; createdAt: Date }[];
};

export type RideWithDetails = Ride & {
  passenger: Pick<User, "id" | "name" | "image" | "phone">;
  driver: {
    userId: string;
    vehicleType: string;
    vehicleNumber: string;
    rating: number;
    user: Pick<User, "name" | "image" | "phone">;
  } | null;
};

export type ProductWithStock = Product;

export type OrderWithItems = Order & {
  items: (import("@prisma/client").OrderItem & { product: Product })[];
  payment: import("@prisma/client").Payment | null;
};

export type DashboardStats = {
  safetyScore: number;
  activeTrip: TripWithUpdates | null;
  activeSos: SosAlert | null;
  recentNotifications: Notification[];
  totalOrders: number;
  upcomingPeriod: Date | null;
  trustedContacts: number;
};

// API Response types
export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

// SOS types
export type SosPayload = {
  latitude: number;
  longitude: number;
  address?: string;
};

// Location types
export type LocationPayload = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  tripId?: string;
};

// Cart types (client-side Zustand store)
export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
};

export type CartStore = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  itemCount: () => number;
};

// Period tracker
export type PeriodInsights = {
  lastPeriodStart: Date | null;
  nextPeriodDate: Date | null;
  cycleLength: number;
  daysUntilNextPeriod: number | null;
  ovulationDate: Date | null;
  phase: "menstrual" | "follicular" | "ovulation" | "luteal" | "unknown";
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: "USER" | "ADMIN" | "DRIVER" | "VOLUNTEER";
    };
  }
  interface User {
    role: "USER" | "ADMIN" | "DRIVER" | "VOLUNTEER";
  }
}
