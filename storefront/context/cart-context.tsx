"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Product } from "@/lib/catalog";

const CART_STORAGE_KEY = "ng-gaming-cart-v1";

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
  stockAtAdd: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isReady: boolean;
  addItem: (product: Product, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function parseCartItem(value: unknown): CartItem | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<CartItem>;
  if (
    !Number.isSafeInteger(item.productId) ||
    typeof item.name !== "string" ||
    typeof item.price !== "number" ||
    !Number.isFinite(item.price) ||
    typeof item.quantity !== "number" ||
    !Number.isSafeInteger(item.quantity) ||
    item.quantity < 1 ||
    typeof item.stockAtAdd !== "number" ||
    !Number.isSafeInteger(item.stockAtAdd) ||
    item.stockAtAdd < 1
  ) {
    return null;
  }

  return {
    productId: item.productId!,
    name: item.name,
    price: item.price,
    imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : null,
    quantity: Math.min(item.quantity, item.stockAtAdd),
    stockAtAdd: item.stockAtAdd,
  };
}

function readStoredCart(): CartItem[] {
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(parseCartItem).filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function getStock(product: Product): number {
  return Math.max(0, Math.floor(product.stock?.quantity ?? 0));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedItems = readStoredCart();
    const hydrationTimer = window.setTimeout(() => {
      setItems(storedItems);
      setIsReady(true);
    }, 0);

    return () => window.clearTimeout(hydrationTimer);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // The cart remains usable for the current page if browser storage is unavailable.
    }
  }, [items, isReady]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    const stockAtAdd = getStock(product);
    const price = Number(product.price);
    if (stockAtAdd < 1 || !Number.isFinite(price) || price < 0) return;
    const amount = Math.max(1, Math.min(Math.floor(quantity), stockAtAdd));

    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (!existing) {
        return [...current, {
          productId: product.id,
          name: product.name,
          price,
          imageUrl: product.imageUrl,
          quantity: amount,
          stockAtAdd,
        }];
      }

      return current.map((item) => item.productId === product.id
        ? {
            ...item,
            name: product.name,
            price,
            imageUrl: product.imageUrl,
            stockAtAdd,
            quantity: Math.min(item.quantity + amount, stockAtAdd),
          }
        : item);
    });
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((current) => current.map((item) => item.productId === productId
      ? { ...item, quantity: Math.max(1, Math.min(Math.floor(quantity), item.stockAtAdd)) }
      : item));
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    isReady,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, isReady, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}