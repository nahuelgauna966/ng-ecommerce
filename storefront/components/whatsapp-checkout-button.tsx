"use client";

import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/catalog";

function getWhatsAppNumber(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
}

export function WhatsAppCheckoutButton() {
  const { items, subtotal } = useCart();
  const phone = getWhatsAppNumber();
  const validPhone = /^[1-9]\d{9,14}$/.test(phone);
  const disabled = items.length === 0 || !validPhone;

  function openWhatsApp() {
    if (disabled) return;

    const lines = items.map((item) =>
      `• ${item.name} x${item.quantity} — ${formatPrice(item.price * item.quantity)}`,
    );
    const message = [
      "Hola, quiero consultar por este pedido de NG Gaming:",
      "",
      ...lines,
      "",
      `Subtotal de productos (no incluye envío): ${formatPrice(subtotal)}`,
      "¿Me confirman disponibilidad, precio vigente y costo de envío? Entiendo que el pedido todavía no está confirmado.",
    ].join("\n");

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="whatsapp-checkout">
      <button className="button button--primary whatsapp-checkout__button" disabled={disabled} onClick={openWhatsApp} type="button">
        Consultar pedido por WhatsApp <span aria-hidden="true">↗</span>
      </button>
      {!validPhone && (
        <p role="status">El contacto de WhatsApp todavía no está configurado. Se debe definir NEXT_PUBLIC_WHATSAPP_NUMBER para habilitar esta opción.</p>
      )}
    </div>
  );
}