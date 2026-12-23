"use client";

import { useState } from "react";

import { useCart } from "@/context/cart-context";
import type { Product } from "@/lib/catalog";

export function AddToCartButton({ product, className = "" }: { product: Product; className?: string }) {
  const { addItem, isReady } = useCart();
  const [added, setAdded] = useState(false);
  const available = product.isActive && (product.stock?.quantity ?? 0) > 0;

  function handleAdd() {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button
      className={`add-to-cart-button ${className}`.trim()}
      disabled={!available || !isReady}
      onClick={handleAdd}
      type="button"
    >
      {added ? "Agregado al carrito ✓" : available ? "Agregar al carrito" : "Sin stock"}
      {!added && available && <span aria-hidden="true">＋</span>}
    </button>
  );
}