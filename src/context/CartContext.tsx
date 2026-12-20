"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { CartItem, Dish } from "@/types";
import { useHydrated, usePersistedState } from "@/hooks/usePersistedState";

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalCount: number;
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  lastAddedTick: number;
  addToCart: (dish: Dish, quantity?: number, addedBy?: string) => void;
  removeFromCart: (dishId: string) => void;
  updateQuantity: (dishId: string, delta: number) => void;
  clearCart: () => void;
  replaceCartWithItems: (newItems: CartItem[]) => void;
}

const STORAGE_KEY = "craveloop_cart_v1";
const EMPTY_CART: CartItem[] = [];

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = usePersistedState<CartItem[]>(
    STORAGE_KEY,
    EMPTY_CART
  );
  const hydrated = useHydrated();
  const [lastAddedTick, setLastAddedTick] = useState(0);

  const addToCart = useCallback(
    (dish: Dish, quantity = 1, addedBy?: string) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.dish.id === dish.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
            addedBy: addedBy || updated[existingIndex].addedBy,
          };
          return updated;
        }
        return [...prev, { dish, quantity, addedBy }];
      });
      setLastAddedTick((t) => t + 1);
    },
    [setItems]
  );

  const removeFromCart = useCallback(
    (dishId: string) => {
      setItems((prev) => prev.filter((item) => item.dish.id !== dishId));
    },
    [setItems]
  );

  const updateQuantity = useCallback(
    (dishId: string, delta: number) => {
      setItems((prev) =>
        prev
          .map((item) =>
            item.dish.id === dishId
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    [setItems]
  );

  const clearCart = useCallback(() => {
    setItems(EMPTY_CART);
  }, [setItems]);

  const replaceCartWithItems = useCallback(
    (newItems: CartItem[]) => {
      setItems(newItems);
      setLastAddedTick((t) => t + 1);
    },
    [setItems]
  );

  const totals = useMemo(() => {
    const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = items.reduce(
      (acc, item) => acc + item.dish.price * item.quantity,
      0
    );
    const deliveryFee = subtotal === 0 ? 0 : subtotal >= 499 ? 0 : 39;
    const taxes = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + taxes;
    return { totalCount, subtotal, deliveryFee, taxes, total };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      ...totals,
      lastAddedTick,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      replaceCartWithItems,
    }),
    [
      items,
      hydrated,
      totals,
      lastAddedTick,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      replaceCartWithItems,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
