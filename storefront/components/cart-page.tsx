"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/catalog";
import { WhatsAppCheckoutButton } from "@/components/whatsapp-checkout-button";

export function CartPage() {
  const { items, subtotal, isReady, setQuantity, removeItem, clearCart } = useCart();

  if (!isReady) {
    return (
      <main className="cart-page page-wrap" id="contenido-principal" aria-busy="true">
        <p className="eyebrow">NG Gaming · Tu pedido</p>
        <h1>Mi carrito.</h1>
        <p className="cart-loading">Cargando tu carrito…</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="cart-page page-wrap" id="contenido-principal">
        <p className="eyebrow">NG Gaming · Tu pedido</p>
        <h1>Mi carrito.</h1>
        <section className="cart-empty">
          <span aria-hidden="true" className="catalog-state__symbol">＋</span>
          <h2>Tu carrito está esperando un upgrade.</h2>
          <p>Explorá el catálogo y agregá los productos por los que quieras consultar.</p>
          <Link className="button button--primary" href="/catalogo">Explorar catálogo <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <main className="cart-page page-wrap" id="contenido-principal">
      <div className="cart-heading">
        <div>
          <p className="eyebrow">NG Gaming · Tu pedido</p>
          <h1>Mi carrito.</h1>
          <p>Revisá los productos antes de enviarnos tu consulta.</p>
        </div>
        <button className="cart-clear" onClick={clearCart} type="button">Vaciar carrito</button>
      </div>

      <div className="cart-layout">
        <section aria-label="Productos en el carrito" className="cart-items">
          {items.map((item) => (
            <article className="cart-item" key={item.productId}>
              <Link className="cart-item__image" href={`/catalogo/${item.productId}`}>
                {item.imageUrl ? (
                  <Image alt="" height={120} src={item.imageUrl} unoptimized width={140} />
                ) : <span aria-hidden="true">NG</span>}
              </Link>
              <div className="cart-item__info">
                <Link className="cart-item__name" href={`/catalogo/${item.productId}`}>{item.name}</Link>
                <span className="cart-item__price">{formatPrice(item.price)} c/u</span>
                <span className="cart-item__stock-note">Disponibilidad a confirmar</span>
                <div className="cart-item__actions">
                  <div aria-label={`Cantidad de ${item.name}`} className="quantity-control">
                    <button aria-label="Restar una unidad" disabled={item.quantity <= 1} onClick={() => setQuantity(item.productId, item.quantity - 1)} type="button">−</button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button aria-label="Sumar una unidad" disabled={item.quantity >= item.stockAtAdd} onClick={() => setQuantity(item.productId, item.quantity + 1)} type="button">＋</button>
                  </div>
                  <button className="cart-item__remove" onClick={() => removeItem(item.productId)} type="button">Quitar</button>
                </div>
              </div>
              <strong className="cart-item__total">{formatPrice(item.price * item.quantity)}</strong>
            </article>
          ))}
          <Link className="cart-continue" href="/catalogo"><span aria-hidden="true">←</span> Seguir explorando</Link>
        </section>

        <aside aria-label="Resumen del pedido" className="cart-summary">
          <h2>Resumen</h2>
          <div className="cart-summary__row"><span>Productos ({items.reduce((count, item) => count + item.quantity, 0)})</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="cart-summary__row"><span>Envío</span><span>A cotizar</span></div>
          <div className="cart-summary__subtotal"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <p className="cart-summary__disclaimer">El subtotal es orientativo: no incluye envío. Precio vigente, stock y costo de entrega se confirman al coordinar el pedido. Esta consulta no confirma una compra ni realiza un cobro.</p>
          <WhatsAppCheckoutButton />
        </aside>
      </div>
    </main>
  );
}