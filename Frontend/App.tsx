
import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductList } from './components/ProductList';
import { CategoryFilter } from './components/CategoryFilter';
import { OrderCart } from './components/OrderCart';
import { CallToAction } from './components/CallToAction';
import { ProductDetailModal } from './components/ProductDetailModal';
import { OrderFormModal } from './components/OrderFormModal';
import * as api from './api';
import { DEFAULT_SETTINGS } from './constants';
import type { Product, CartItem, Category, SiteSettings } from './types';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(['All']);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [catalog, fetchedSettings] = await Promise.all([
          api.getCatalog(),
          api.getSettings(),
        ]);
        setProducts(catalog.products);
        setCategories(['All', ...catalog.categories]);
        setSettings(fetchedSettings);
      } catch (error) {
        console.error("Failed to fetch catalog:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') {
      return products;
    }
    return products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  const addToCart = (product: Product, quantity: number) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.sku === product.sku);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.sku === product.sku
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
  };

  const updateCartQuantity = (sku: string, newQuantity: number) => {
    setCart(prevCart => {
      if (newQuantity <= 0) {
        return prevCart.filter(item => item.product.sku !== sku);
      }
      return prevCart.map(item =>
        item.product.sku === sku ? { ...item, quantity: newQuantity } : item
      );
    });
  };

  const removeFromCart = (sku: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.sku !== sku));
  };

  const clearCart = () => {
    setCart([]);
  }

  const handleOrderSubmit = async (orderDetails: any) => {
    try {
      const response = await api.submitOrder({ orderDetails, cart });
      if (response.success) {
        console.log("Order Submitted:", { orderDetails, cart, orderId: response.orderId });
        clearCart();
        setIsOrderFormOpen(false);
        setIsCartOpen(false);
        alert("Order submitted successfully! We will contact you shortly.");
      } else {
        alert("There was an issue submitting your order. Please try again.");
      }
    } catch (error) {
       console.error("Order submission failed:", error);
       alert("An error occurred while submitting your order. Please try again later.");
    }
  };

  return (
    <div className="min-h-screen font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 pb-32">
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />
        <ProductList
          products={filteredProducts}
          onAddToCart={addToCart}
          onViewProduct={setSelectedProduct}
          isLoading={isLoading}
        />
      </main>

      <CallToAction
        phoneNumber={settings.businessContact.phone}
        whatsAppNumber={settings.businessContact.whatsApp}
      />
      
      <OrderCart
        cart={cart}
        isOpen={isCartOpen}
        setIsOpen={setIsCartOpen}
        updateCartQuantity={updateCartQuantity}
        removeFromCart={removeFromCart}
        onCheckout={() => setIsOrderFormOpen(true)}
      />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      {isOrderFormOpen && (
        <OrderFormModal
          isOpen={isOrderFormOpen}
          onClose={() => setIsOrderFormOpen(false)}
          onSubmit={handleOrderSubmit}
        />
      )}
    </div>
  );
}

export default App;
