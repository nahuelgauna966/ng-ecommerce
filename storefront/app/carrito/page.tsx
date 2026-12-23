import type { Metadata } from "next";

import { CartPage } from "@/components/cart-page";

export const metadata: Metadata = {
  title: "Mi carrito",
  description: "Revisá los productos de tu consulta a NG Gaming.",
};

export default function CartRoute() {
  return <CartPage />;
}