export type Category = string;

export interface Product {
  sku: string;
  name: string;
  category: Category;
  price: number;
  quantity: number;
  minOrderQuantity: number;
  image: string;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BusinessContact {
  phone: string;
  whatsApp: string;
  email: string;
}

export interface SiteSettings {
  siteName: string;
  heroTitle: string;
  heroDescription: string;
  businessContact: BusinessContact;
}
