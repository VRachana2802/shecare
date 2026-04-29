// lib/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, CartStore } from "@/types";

// Cart Store
export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          if (existing) {
            return { items: state.items.map((i) => i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i) };
          }
          return { items: [...state.items, { ...item, quantity: 1 }] };
        }),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: quantity === 0
            ? state.items.filter((i) => i.productId !== productId)
            : state.items.map((i) => i.productId === productId ? { ...i, quantity } : i),
        })),
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: "shecare-cart" }
  )
);

// SOS State
type SosState = {
  isActive: boolean;
  alertId: string | null;
  activate: (alertId: string) => void;
  deactivate: () => void;
};
export const useSosStore = create<SosState>((set) => ({
  isActive: false,
  alertId: null,
  activate: (alertId) => set({ isActive: true, alertId }),
  deactivate: () => set({ isActive: false, alertId: null }),
}));

// Notification Store
type NotifState = {
  unreadCount: number;
  setUnreadCount: (n: number) => void;
  increment: () => void;
};
export const useNotifStore = create<NotifState>((set) => ({
  unreadCount: 0,
  setUnreadCount: (n) => set({ unreadCount: n }),
  increment: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
}));
