import type { Product, SiteSettings } from './types';

export const DEFAULT_SETTINGS: SiteSettings = {
    siteName: 'NotesBog Wholesale',
    heroTitle: 'Bulk stationery made simple',
    heroDescription: 'Manage products, pricing, and business contact details from one place.',
    businessContact: {
    phone: '1234567890',
    whatsApp: '1234567890',
    email: 'sales@notesbog.com',
    },
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    sku: 'NB-001',
    name: 'Classic Spiral Notebook',
    category: 'Notebooks',
    price: 3.50,
    quantity: 150,
    minOrderQuantity: 12,
    image: 'https://picsum.photos/seed/NB-001/400/400',
    description: 'A reliable 100-page spiral notebook for daily use. A4 size, ruled pages.'
  },
  {
    sku: 'NB-002',
    name: 'Executive Leather Journal',
    category: 'Notebooks',
    price: 12.00,
    quantity: 45,
    minOrderQuantity: 6,
    image: 'https://picsum.photos/seed/NB-002/400/400',
    description: 'Premium faux leather cover with 200 high-quality cream pages. Perfect for professionals.'
  },
  {
    sku: 'PEN-001',
    name: 'Blue Ballpoint Pens (Box of 50)',
    category: 'Pens',
    price: 15.00,
    quantity: 200,
    minOrderQuantity: 1,
    image: 'https://picsum.photos/seed/PEN-001/400/400',
    description: 'A box of 50 smooth-writing blue ballpoint pens with a comfortable grip.'
  },
  {
    sku: 'PEN-002',
    name: 'Gel Pen Set (12 Colors)',
    category: 'Pens',
    price: 8.75,
    quantity: 8,
    minOrderQuantity: 4,
    image: 'https://picsum.photos/seed/PEN-002/400/400',
    description: 'Vibrant set of 12 assorted color gel pens for creative work and note-taking.'
  },
  {
    sku: 'MRK-001',
    name: 'Permanent Markers (Black, Pack of 12)',
    category: 'Markers',
    price: 9.99,
    quantity: 120,
    minOrderQuantity: 1,
    image: 'https://picsum.photos/seed/MRK-001/400/400',
    description: 'Pack of 12 chisel-tip black permanent markers. Dries quickly and is water-resistant.'
  },
  {
    sku: 'MRK-002',
    name: 'Whiteboard Markers (4-Color Set)',
    category: 'Markers',
    price: 4.50,
    quantity: 0,
    minOrderQuantity: 10,
    image: 'https://picsum.photos/seed/MRK-002/400/400',
    description: 'Set of 4 dry-erase markers (Black, Blue, Red, Green). Low odor and easy to wipe.'
  },
  {
    sku: 'FIL-001',
    name: 'Document Box File',
    category: 'Files',
    price: 5.25,
    quantity: 90,
    minOrderQuantity: 10,
    image: 'https://picsum.photos/seed/FIL-001/400/400',
    description: 'Durable cardboard box file with a secure latch for storing A4 documents.'
  },
  {
    sku: 'FIL-002',
    name: 'Plastic Sleeve Folders (Pack of 20)',
    category: 'Files',
    price: 7.00,
    quantity: 300,
    minOrderQuantity: 1,
    image: 'https://picsum.photos/seed/FIL-002/400/400',
    description: 'Pack of 20 transparent plastic folders to protect and organize your important papers.'
  }
];
