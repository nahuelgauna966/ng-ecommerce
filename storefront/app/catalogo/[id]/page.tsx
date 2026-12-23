import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/add-to-cart-button";
import {
  formatPrice,
  getComponentLabel,
  getProductAvailability,
  getProduct,
} from "@/lib/catalog";

type ProductPageProps = { params: Promise<{ id: string }> };

async function loadProduct(params: ProductPageProps["params"]) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let product;
  try {
    product = await getProduct(Number(id));
  } catch {
    notFound();
  }

  if (!product.isActive || (product.stock?.quantity ?? 0) <= 0) notFound();
  return product;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await loadProduct(params);
  return {
    title: product.name,
    description: product.description || `${product.name} disponible en NG Gaming.`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await loadProduct(params);
  const availability = getProductAvailability(product);

  return (
    <main className="product-detail page-wrap" id="contenido-principal">
      <nav aria-label="Migas de pan" className="breadcrumbs">
        <Link href="/">Inicio</Link><span aria-hidden="true">/</span>
        <Link href="/catalogo">Catálogo</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail__layout">
        <div className="product-detail__visual">
          {product.imageUrl ? (
            <Image alt={product.name} className="product-detail__photo" height={760} src={product.imageUrl} unoptimized width={900} />
          ) : (
            <span aria-hidden="true" className="product-detail__placeholder">NG</span>
          )}
          <span className="product-detail__image-index">NG / PRODUCT {String(product.id).padStart(3, "0")}</span>
        </div>

        <section aria-labelledby="product-title" className="product-detail__info">
          <p className="eyebrow">{product.brand || getComponentLabel(product.componentType)}</p>
          <h1 id="product-title">{product.name}</h1>
          <p className="product-detail__type">{getComponentLabel(product.componentType)}{product.category ? ` · ${product.category.name}` : ""}</p>
          <p className="product-detail__price">{formatPrice(product.price)}</p>
          <div className="product-detail__availability"><span aria-hidden="true" />{availability}</div>
          <AddToCartButton className="product-detail__add" product={product} />
          <div className="product-detail__shipping">
            <span aria-hidden="true">↗</span>
            <p>El envío se cotiza y coordina luego de compartir tu dirección. El pago online todavía no está habilitado.</p>
          </div>

          {product.description && (
            <div className="product-detail__description">
              <h2>Descripción</h2>
              <p>{product.description}</p>
            </div>
          )}

          {product.hardwareSpecs && Object.keys(product.hardwareSpecs).length > 0 && (
            <div className="product-detail__specs">
              <h2>Especificaciones</h2>
              <dl>
                {Object.entries(product.hardwareSpecs).map(([key, value]) => (
                  <div key={key}><dt>{key.replace(/([A-Z])/g, " $1")}</dt><dd>{Array.isArray(value) ? value.join(", ") : value}</dd></div>
                ))}
              </dl>
            </div>
          )}

          <Link className="button button--text product-detail__back" href="/catalogo">
            <span aria-hidden="true">←</span> Volver al catálogo
          </Link>
        </section>
      </div>
    </main>
  );
}