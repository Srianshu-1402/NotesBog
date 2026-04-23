
import React, { useState } from 'react';
import type { Product } from '../types';
import { XIcon } from './icons/XIcon';
import { StockBadge } from './StockBadge';
import { PlusIcon } from './icons/PlusIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart }) => {
  const [quantity, setQuantity] = useState(product.minOrderQuantity);
  const isOutOfStock = product.quantity <= 0;
  
  const handleAddToCart = () => {
    if (!isOutOfStock) {
      onAddToCart(product, quantity);
      onClose();
    }
  };

  const whatsAppLink = `https://wa.me/?text=${encodeURIComponent(`I have a question about product: ${product.name} (SKU: ${product.sku}). Link: ${window.location.href}`)}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <XIcon className="h-6 w-6" />
            </button>
          </div>
          
          <div className="mt-4 md:flex md:space-x-6">
            <div className="md:w-1/2">
                <img src={product.image} alt={product.name} className="w-full rounded-lg object-cover aspect-square"/>
            </div>
            <div className="mt-4 md:mt-0 md:w-1/2">
                <div className="flex items-center space-x-2">
                    <StockBadge quantity={product.quantity}/>
                    <span className="text-sm text-gray-500">SKU: {product.sku}</span>
                </div>
                <p className="text-3xl font-extrabold text-gray-900 my-3">${product.price.toFixed(2)}</p>
                <p className="text-gray-600 text-sm">{product.description}</p>

                <div className="mt-4 text-sm">
                    <p><span className="font-semibold">Category:</span> {product.category}</p>
                    <p><span className="font-semibold">Available Stock:</span> {product.quantity} units</p>
                    <p><span className="font-semibold">Minimum Order:</span> {product.minOrderQuantity} units</p>
                </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
             <div className="flex-grow flex items-center justify-center sm:justify-start">
                 <label htmlFor="quantity" className="mr-2 font-semibold">Qty:</label>
                 <input
                    type="number"
                    id="quantity"
                    min={product.minOrderQuantity}
                    max={product.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(product.minOrderQuantity, parseInt(e.target.value, 10)))}
                    className="w-24 p-2 border rounded-md"
                    disabled={isOutOfStock}
                />
             </div>
             <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`w-full sm:w-auto flex-grow flex items-center justify-center text-base font-semibold py-3 px-6 rounded-md transition-colors ${
                    isOutOfStock
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
                >
                <PlusIcon className="w-5 h-5 mr-2" />
                Add to Order
            </button>
          </div>
          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full flex items-center justify-center bg-green-100 text-green-700 py-2 rounded-md hover:bg-green-200"
          >
            <WhatsAppIcon className="h-5 w-5 mr-2" />
            Share on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};
