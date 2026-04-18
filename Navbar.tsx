import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartItem {
  partId: string;
  partNumber: string;
  description: string;
  quantity: number;
  unitPrice: number;   // customer price or list price
  listPrice: number;
  imageUrl?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (partNumber: string) => void;
  updateQty: (partNumber: string, quantity: number) => void;
  clear: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem) =>
        set((state) => {
          const existing = state.items.find((i) => i.partNumber === newItem.partNumber);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.partNumber === newItem.partNumber
                  ? { ...i, quantity: i.quantity + newItem.quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, newItem] };
        }),

      removeItem: (partNumber) =>
        set((state) => ({ items: state.items.filter((i) => i.partNumber !== partNumber) })),

      updateQty: (partNumber, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.partNumber !== partNumber)
              : state.items.map((i) => (i.partNumber === partNumber ? { ...i, quantity } : i)),
        })),

      clear: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    }),
    {
      name: "excede-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
