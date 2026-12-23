"use client";

import type { ReactNode } from "react";

import { CartProvider } from "@/context/cart-context";

export function CartShell({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}