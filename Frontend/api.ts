import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './constants';
import type { CartItem, Product, SiteSettings } from './types';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

interface CatalogResponse {
  products: Product[];
  categories: string[];
}

interface OrderPayload {
  orderDetails: Record<string, unknown>;
  cart: CartItem[];
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const getCatalog = async (): Promise<CatalogResponse> => {
  try {
    return await requestJson<CatalogResponse>('/products');
  } catch (error) {
    console.error('Falling back to local products:', error);
    return {
      products: DEFAULT_PRODUCTS,
      categories: Array.from(new Set(DEFAULT_PRODUCTS.map((product) => product.category))),
    };
  }
};

export const getSettings = async (): Promise<SiteSettings> => {
  try {
    return await requestJson<SiteSettings>('/settings');
  } catch (error) {
    console.error('Falling back to local settings:', error);
    return DEFAULT_SETTINGS;
  }
};

export const submitOrder = async (
  order: OrderPayload,
): Promise<{ success: boolean; orderId: string }> => {
  try {
    return await requestJson<{ success: boolean; orderId: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  } catch (error) {
    console.error('Falling back to local order simulation:', error);
    return { success: true, orderId: `order_${Date.now()}` };
  }
};
