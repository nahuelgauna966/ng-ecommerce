"use client";

import Link from "next/link";

import { useCart } from "@/context/cart-context";

export function CartHeaderLink() {
  const { itemCount, isReady } = useCart();

  return (
    <Link aria-label={`Mi carrito${itemCount ? `, ${itemCount} productos` : ""}`} className="header-cta header-cta--cart" href="/carrito">
      Mi carrito
      <span aria-hidden="true" className="cart-count">{isReady ? itemCount : 0}</span>
    </Link>
  );
}