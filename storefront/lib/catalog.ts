export const COMPONENT_TYPES = [
  { value: "cpu", label: "Procesadores" },
  { value: "gpu", label: "Placas de video" },
  { value: "motherboard", label: "Motherboards" },
  { value: "ram", label: "Memorias RAM" },
  { value: "psu", label: "Fuentes" },
  { value: "storage", label: "Almacenamiento" },
  { value: "case", label: "Gabinetes" },
  { value: "cooler", label: "Refrigeración" },
  { value: "peripheral", label: "Periféricos" },
  { value: "other", label: "Otros" },
] as const;

export type ComponentType = (typeof COMPONENT_TYPES)[number]["value"];

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  imageUrl: string | null;
  isActive: boolean;
  brand: string | null;
  componentType: ComponentType | null;
  isFeatured: boolean;
  category: Category | null;
  stock: { quantity: number } | null;
  hardwareSpecs: Record<string, string | number | string[]> | null;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface CatalogFilters {
  page: number;
  search: string;
  categoryId: number | null;
  componentType: ComponentType | null;
  brand: string;
}

const apiBaseUrl = (process.env.API_BASE_URL ?? "http://localhost:3001/api/v1").replace(
  /\/$/,
  "",
);

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`La API respondió con estado ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function toQueryString(params: Record<string, string | number | null>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== "") searchParams.set(key, String(value));
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function getProducts(filters: CatalogFilters): Promise<PaginatedProducts> {
  return fetchApi<PaginatedProducts>(
    `/products${toQueryString({
      page: filters.page,
      limit: 12,
      search: filters.search,
      categoryId: filters.categoryId,
      componentType: filters.componentType,
      brand: filters.brand,
    })}`,
  );
}

export async function getProduct(id: number): Promise<Product> {
  return fetchApi<Product>(`/products/${id}`);
}

export async function getCategories(): Promise<Category[]> {
  return fetchApi<Category[]>("/categories");
}

export async function getBrands(): Promise<string[]> {
  return fetchApi<string[]>("/products/brands");
}

export function formatPrice(price: number | string): string {
  const value = Number(price);
  if (!Number.isFinite(value)) return "Consultar precio";

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getComponentLabel(componentType: ComponentType | null): string {
  return COMPONENT_TYPES.find((component) => component.value === componentType)?.label ?? "Hardware";
}

export function getProductAvailability(product: Product): string {
  if (!product.isActive || (product.stock?.quantity ?? 0) <= 0) return "Sin stock";
  return "Disponible";
}