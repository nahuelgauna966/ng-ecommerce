import type { Metadata } from "next";
import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import {
  COMPONENT_TYPES,
  getBrands,
  getCategories,
  getProducts,
  type CatalogFilters,
  type ComponentType,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explorá componentes, periféricos y hardware gaming en NG Gaming.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parseFilters(params: Record<string, string | string[] | undefined>): CatalogFilters {
  const pageValue = Number.parseInt(firstValue(params.page), 10);
  const categoryValue = Number.parseInt(firstValue(params.categoryId), 10);
  const componentValue = firstValue(params.componentType);
  const validComponent = COMPONENT_TYPES.some((item) => item.value === componentValue);

  return {
    page: Number.isFinite(pageValue) && pageValue > 0 ? Math.min(pageValue, 10000) : 1,
    search: firstValue(params.search).trim().slice(0, 100),
    categoryId: Number.isFinite(categoryValue) && categoryValue > 0 ? categoryValue : null,
    componentType: validComponent ? (componentValue as ComponentType) : null,
    brand: firstValue(params.brand).trim().slice(0, 100),
  };
}

function buildPageHref(filters: CatalogFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.categoryId) params.set("categoryId", String(filters.categoryId));
  if (filters.componentType) params.set("componentType", filters.componentType);
  if (filters.brand) params.set("brand", filters.brand);
  params.set("page", String(page));
  return `/catalogo?${params.toString()}`;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseFilters(await searchParams);

  const [productsResult, categoriesResult, brandsResult] = await Promise.allSettled([
    getProducts(filters),
    getCategories(),
    getBrands(),
  ]);

  const products = productsResult.status === "fulfilled" ? productsResult.value : null;
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const brands = brandsResult.status === "fulfilled" ? brandsResult.value : [];
  const apiUnavailable = !products;
  const totalPages = products ? Math.ceil(products.total / products.limit) : 0;
  const hasFilters = Boolean(filters.search || filters.categoryId || filters.componentType || filters.brand);

  return (
    <main className="catalog-page page-wrap" id="contenido-principal">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">NG Gaming · Hardware</p>
          <h1>Encontrá tu próximo <span>upgrade.</span></h1>
          <p>Componentes y periféricos para armar un setup que vaya con vos.</p>
        </div>
        <span className="catalog-heading__index">CATÁLOGO / ARS</span>
      </div>

      <form action="/catalogo" className="catalog-toolbar">
        <label className="catalog-search">
          <span className="sr-only">Buscar productos</span>
          <span aria-hidden="true" className="catalog-search__icon">⌕</span>
          <input defaultValue={filters.search} maxLength={100} name="search" placeholder="Buscar componentes, marcas..." />
          <button type="submit">Buscar</button>
        </label>
        <div className="catalog-toolbar__count">
          {products ? `${products.total} ${products.total === 1 ? "producto" : "productos"}` : "Catálogo"}
        </div>
      </form>

      <div className="catalog-layout">
        <aside aria-label="Filtros del catálogo" className="catalog-filters">
          <div className="catalog-filters__heading">
            <h2>Filtros</h2>
            {hasFilters && <Link href="/catalogo">Limpiar</Link>}
          </div>
          <form action="/catalogo" className="filter-form">
            {filters.search && <input name="search" type="hidden" value={filters.search} />}
            <label htmlFor="categoryId">Categoría</label>
            <select defaultValue={filters.categoryId ?? ""} id="categoryId" name="categoryId">
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>

            <label htmlFor="componentType">Tipo de producto</label>
            <select defaultValue={filters.componentType ?? ""} id="componentType" name="componentType">
              <option value="">Todos los tipos</option>
              {COMPONENT_TYPES.map((component) => (
                <option key={component.value} value={component.value}>{component.label}</option>
              ))}
            </select>

            <label htmlFor="brand">Marca</label>
            <select defaultValue={filters.brand} id="brand" name="brand">
              <option value="">Todas las marcas</option>
              {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
            </select>
            <button className="button button--primary filter-form__submit" type="submit">Aplicar filtros</button>
          </form>
          <p className="catalog-filters__note">El costo de envío se coordina luego de compartir tu dirección.</p>
        </aside>

        <section aria-label="Productos disponibles" className="catalog-results">
          {apiUnavailable ? (
            <div className="catalog-state catalog-state--error" role="alert">
              <span className="catalog-state__symbol">!</span>
              <h2>No pudimos cargar el catálogo.</h2>
              <p>La tienda no pudo conectarse con el servicio de productos. Intentá nuevamente en unos minutos.</p>
              <p className="catalog-state__hint">Si estás ejecutando el sitio localmente, verificá API_BASE_URL y que el backend esté iniciado.</p>
              <Link className="button button--primary" href="/catalogo">Reintentar</Link>
            </div>
          ) : products.data.length === 0 ? (
            <div className="catalog-state">
              <span className="catalog-state__symbol">⌕</span>
              <h2>{hasFilters ? "No encontramos productos con esos filtros." : "Todavía no hay productos disponibles."}</h2>
              <p>{hasFilters ? "Probá con otra búsqueda o quitá alguno de los filtros." : "Volvé pronto para explorar el catálogo de NG Gaming."}</p>
              {hasFilters && <Link className="text-link" href="/catalogo">Limpiar filtros <span aria-hidden="true">→</span></Link>}
            </div>
          ) : (
            <>
              <div className="product-grid">
                {products.data.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              {totalPages > 1 && (
                <nav aria-label="Paginación del catálogo" className="catalog-pagination">
                  {filters.page > 1 ? <Link href={buildPageHref(filters, filters.page - 1)}>← Anterior</Link> : <span aria-disabled="true">← Anterior</span>}
                  <span>Página {products.page} de {totalPages}</span>
                  {filters.page < totalPages ? <Link href={buildPageHref(filters, filters.page + 1)}>Siguiente →</Link> : <span aria-disabled="true">Siguiente →</span>}
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}