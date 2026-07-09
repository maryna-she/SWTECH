import type { Product, ProductCategory } from '../pages/Products/products';
import { products as staticProducts } from '../pages/Products/products';
import { BACKEND_API, PUBLIC_API } from './apiClient';

interface BackendProduct {
  id: string;
  name: string;
  nameDe: string | null;
  description: string;
  descriptionDe: string | null;
  price: number;
  stockQuantity: number;
  categories: string[];
  imageUrls: string[];
  detailsEn: string[];
  detailsDe: string[];
  averageRating: number | null;
  reviewCount: number;
}

// Raw product shape as stored in the backend — used by the admin panel
// (unlike the catalog `Product`, which is enriched with images/categories).
export type AdminProduct = BackendProduct;

export interface ProductInput {
  name: string;
  nameDe: string;
  description: string;
  descriptionDe: string;
  price: number;
  stockQuantity: number;
  categories: string[];
  imageUrls: string[];
  detailsEn: string[];
  detailsDe: string[];
}

const VALID_CATEGORIES: ProductCategory[] = ['hiking', 'camping', 'surfing', 'clothing', 'footwear'];
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(price);

// The rating comes from real reviews now; "0" when the product has none yet.
const formatRating = (average: number | null) =>
  average != null ? average.toFixed(1) : '0';

const toCategories = (raw: string[]): ProductCategory[] => {
  const valid = (raw ?? []).filter((c): c is ProductCategory =>
    VALID_CATEGORIES.includes(c as ProductCategory),
  );
  return valid.length > 0 ? valid : ['hiking'];
};

const shorten = (text: string) => (text.length > 120 ? `${text.slice(0, 117)}…` : text);

const toProduct = (backend: BackendProduct): Product => {
  const matched = staticProducts.find(
    (p) => p.title.en === backend.name || p.title.de === backend.name,
  );

  if (matched) {
    // Known catalog product: keep the curated static copy/images, but let the
    // backend own the id, price and real review rating.
    return {
      ...matched,
      id: backend.id,
      price: formatPrice(backend.price),
      rating: formatRating(backend.averageRating),
      reviewCount: backend.reviewCount,
    };
  }

  // Admin-created product: build the display model from the backend's own
  // bilingual + structured fields.
  const nameDe = backend.nameDe?.trim() || backend.name;
  const descDe = backend.descriptionDe?.trim() || backend.description;
  const images = backend.imageUrls?.length ? backend.imageUrls : [DEFAULT_IMAGE];
  const detailsEn = backend.detailsEn?.length
    ? backend.detailsEn
    : [`${backend.stockQuantity} items available`];
  const detailsDe = backend.detailsDe?.length
    ? backend.detailsDe
    : [`${backend.stockQuantity} Stück verfügbar`];

  return {
    id: backend.id,
    categories: toCategories(backend.categories),
    price: formatPrice(backend.price),
    rating: formatRating(backend.averageRating),
    reviewCount: backend.reviewCount,
    accent: '#2f6f4f',
    images,
    title: { de: nameDe, en: backend.name },
    shortText: { de: shorten(descDe), en: shorten(backend.description) },
    description: { de: descDe, en: backend.description },
    details: { de: detailsDe, en: detailsEn },
  };
};

export const getProducts = async (): Promise<Product[]> => {
  const response = await PUBLIC_API.get<BackendProduct[]>('/products', { params: { pageSize: 100 } });
  return response.data.map(toProduct);
};

// ── Admin (requires ADMIN role — enforced by the backend) ──────────────

export const getAdminProducts = async (): Promise<AdminProduct[]> => {
  const response = await PUBLIC_API.get<AdminProduct[]>('/products', { params: { pageSize: 200 } });
  return response.data;
};

export const createProduct = (input: ProductInput): Promise<AdminProduct> =>
  BACKEND_API.post<AdminProduct>('/products', input).then((res) => res.data);

export const updateProduct = (id: string, input: ProductInput): Promise<AdminProduct> =>
  BACKEND_API.put<AdminProduct>(`/products/${id}`, input).then((res) => res.data);

export const updateStock = (id: string, stockQuantity: number): Promise<AdminProduct> =>
  BACKEND_API.patch<AdminProduct>(`/products/${id}/stock`, null, {
    params: { stockQuantity },
  }).then((res) => res.data);

export const deleteProduct = (id: string): Promise<void> =>
  BACKEND_API.delete(`/products/${id}`).then(() => undefined);
