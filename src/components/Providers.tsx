"use client";

import React from "react";
import { CartProvider } from "@/context/CartContext";
import { AppProvider } from "@/context/AppContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <AppProvider>{children}</AppProvider>
    </CartProvider>
  );
}
