
import React from 'react';
import type { CartItem } from '../types';
import { ShoppingCartIcon } from './icons/ShoppingCartIcon';
import { XIcon } from './icons/XIcon';
import { TrashIcon } from './icons/TrashIcon';

interface OrderCartProps {
  cart: CartItem[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  updateCartQuantity: (sku: string, newQuantity: number) => void;
  removeFromCart: (sku: string) => void;
  onCheckout: () => void;
}

export const OrderCart: React.FC<OrderCartProps> = ({ cart, isOpen, setIsOpen, updateCartQuantity, removeFromCart, onCheckout }) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 md:bottom-8 md:right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-110 z-40"
        aria-label="Open order cart"
      >
        <ShoppingCartIcon className="h-6 w-6" />
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold">
            {totalItems}
          </span>
        )}
      </button>

      {/* Cart Panel */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-semibold">Your Order</h2>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-gray-800">
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4">
            {cart.length === 0 ? (
              <p className="text-gray-500 text-center mt-8">Your order list is empty.</p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {cart.map(({ product, quantity }) => (
                  <li key={product.sku} className="py-4 flex items-center">
                    <img src={product.image} alt={product.name} className="h-16 w-16 rounded object-cover mr-4" />
                    <div className="flex-grow">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-gray-500">${product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => updateCartQuantity(product.sku, parseInt(e.target.value, 10))}
                        className="w-16 text-center border rounded-md p-1"
                      />
                      <button onClick={() => removeFromCart(product.sku)} className="ml-2 text-red-500 hover:text-red-700">
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-4 border-t">
              <div className="flex justify-between font-bold text-lg mb-4">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <button onClick={onCheckout} className="w-full bg-green-600 text-white py-3 rounded-md font-semibold hover:bg-green-700">
                Proceed to Order Form
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
