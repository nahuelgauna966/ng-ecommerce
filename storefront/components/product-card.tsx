import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import {
  formatPrice,
  getComponentLabel,
  getProductAvailability,
  type Product,
} from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  const availability = getProductAvailability(product);
  const available = availability === "Disponible";

  return (
    <article className="product-card">
      <Link
        aria-label={`Ver detalles de ${product.name}`}
        className="product-card__image-link"
        href={`/catalogo/${product.id}`}
      >
        <div className="product-card__image">
          {product.imageUrl ? (
            <Image
              alt={product.name}
              className="product-card__photo"
              height={320}
              src={product.imageUrl}
              unoptimized
              width={400}
            />
          ) : (
            <span aria-hidden="true" className="product-card__placeholder">NG</span>
          )}
          <span className={`product-card__availability${available ? "" : " is-unavailable"}`}>
            <span aria-hidden="true" />
            {availability}
          </span>
          {product.isFeatured && <span className="product-card__badge">Destacado</span>}
        </div>
      </Link>
      <div className="product-card__content">
        <div className="product-card__meta">
          <span>{product.brand || getComponentLabel(product.componentType)}</span>
          {product.category && <span>{product.category.name}</span>}
        </div>
        <h2>
          <Link href={`/catalogo/${product.id}`}>{product.name}</Link>
        </h2>
        <p className="product-card__type">{getComponentLabel(product.componentType)}</p>
        <div className="product-card__bottom">
          <strong>{formatPrice(product.price)}</strong>
          <Link aria-label={`Ver ${product.name}`} href={`/catalogo/${product.id}`}>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <AddToCartButton className="product-card__add" product={product} />
      </div>
    </article>
  );
}