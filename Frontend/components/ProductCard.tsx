
import React from 'react';
import type { Product } from '../types';
import { StockBadge } from './StockBadge';
import { PlusIcon } from './icons/PlusIcon';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
  onViewProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onViewProduct }) => {
  const isOutOfStock = product.quantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click event when adding to cart
    if (!isOutOfStock) {
      onAddToCart(product, product.minOrderQuantity);
    }
  };

  return (
    <div 
      className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
      onClick={() => onViewProduct(product)}
    >
      <div className="relative">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-32 sm:h-48 object-cover"
        />
        <div className="absolute top-2 right-2">
            <StockBadge quantity={product.quantity} />
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-sm sm:text-base font-semibold text-gray-800 truncate flex-grow">{product.name}</h3>
        <p className="text-lg sm:text-xl font-bold text-gray-900 mt-2">${product.price.toFixed(2)}</p>
        <p className="text-xs text-gray-500">MOQ: {product.minOrderQuantity}</p>
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-4 w-full flex items-center justify-center text-sm font-semibold py-2 px-4 rounded-md transition-colors ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add to Order
        </button>
      </div>
    </div>
  );
};
