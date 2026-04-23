
import { PRODUCTS } from './constants';
import type { Product, CartItem } from './types';

// Simulate network delay
const LATENCY = 500;

export const getProducts = (): Promise<Product[]> => {
  console.log('Fetching products...');
  return new Promise(resolve => {
    setTimeout(() => {
      console.log('Products fetched.');
      resolve(PRODUCTS);
    }, LATENCY);
  });
};

interface OrderPayload {
  orderDetails: any;
  cart: CartItem[];
}

export const submitOrder = (order: OrderPayload): Promise<{ success: boolean; orderId: string }> => {
  console.log('Submitting order:', order);
  return new Promise(resolve => {
    setTimeout(() => {
      const orderId = `order_${Date.now()}`;
      console.log(`Order submitted successfully. Order ID: ${orderId}`);
      resolve({ success: true, orderId });
    }, LATENCY);
  });
};
