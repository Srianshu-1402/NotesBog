
import React from 'react';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: Product[];
  onAddToCart: (product: Product, quantity: number) => void;
  onViewProduct: (product: Product) => void;
  isLoading: boolean;
}

export const ProductList: React.FC<ProductListProps> = ({ products, onAddToCart, onViewProduct, isLoading }) => {
  if (isLoading) {
    return (
      <div className="text-center text-gray-500 py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4">Loading Products...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return <div className="text-center text-gray-500 py-16">No products found in this category.</div>
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map(product => (
        <ProductCard 
          key={product.sku} 
          product={product} 
          onAddToCart={onAddToCart}
          onViewProduct={onViewProduct}
        />
      ))}
    </div>
  );
};
