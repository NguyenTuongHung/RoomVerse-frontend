import { apiRequest } from '../../lib/api-client';
import { getStoredToken } from '../auth/authApi';

export interface ApiCategory {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  sortOrder: number;
}

export interface ApiProduct {
  id: number;
  defaultVariantId: number | null;
  categoryId: number;
  categoryName: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  widthCm: number | null;
  depthCm: number | null;
  heightCm: number | null;
  sku: string | null;
  colorName: string | null;
  colorHex: string | null;
  material: string | null;
  imageUrl: string | null;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
  hasModel3d: boolean;
  modelUrl: string | null;
  modelLicense: string | null;
}

export interface ProductQueryParams {
  q?: string;
  categoryId?: number;
  maxPrice?: number;
  hasModel3d?: boolean;
  inStock?: boolean;
  sort?: string;
}

export function listCategories(): Promise<ApiCategory[]> {
  return apiRequest<ApiCategory[]>('/api/categories');
}

export function listProducts(params?: ProductQueryParams): Promise<ApiProduct[]> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.categoryId) qs.set('categoryId', String(params.categoryId));
  if (params?.maxPrice) qs.set('maxPrice', String(params.maxPrice));
  if (params?.hasModel3d) qs.set('hasModel3d', 'true');
  if (params?.inStock) qs.set('inStock', 'true');
  if (params?.sort) qs.set('sort', params.sort);
  const query = qs.toString();
  return apiRequest<ApiProduct[]>(`/api/products${query ? `?${query}` : ''}`);
}

export interface CreateProductPayload {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  widthCm?: number;
  depthCm?: number;
  heightCm?: number;
  colorName?: string;
  colorHex?: string;
  material?: string;
  imageUrl?: string;
  initialStock: number;
}

export interface UpdateProductPayload {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  widthCm?: number;
  depthCm?: number;
  heightCm?: number;
  material?: string;
  imageUrl?: string;
}

export function createProduct(payload: CreateProductPayload): Promise<ApiProduct> {
  const token = getStoredToken();
  return apiRequest<ApiProduct>('/api/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id: number, payload: UpdateProductPayload): Promise<ApiProduct> {
  const token = getStoredToken();
  return apiRequest<ApiProduct>(`/api/admin/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
}

export function updateInventory(
  variantId: number,
  quantityOnHand: number,
): Promise<{
  productVariantId: number;
  quantityOnHand: number;
  quantityReserved: number;
  availableQuantity: number;
}> {
  const token = getStoredToken();
  return apiRequest(`/api/admin/inventories/${variantId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ quantityOnHand }),
  });
}
