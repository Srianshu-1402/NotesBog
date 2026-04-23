
export type Category = 'All' | 'Notebooks' | 'Pens' | 'Markers' | 'Files';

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
