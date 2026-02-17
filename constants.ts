
import { Product, Category } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Cashmere Oversized Sweater',
    price: 245,
    category: 'Womenswear',
    image: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&q=80&w=800',
    description: 'Luxurious 100% cashmere sweater designed for an effortless, relaxed fit. Perfect for cozy evenings or minimalist daywear.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Cream', 'Charcoal', 'Oatmeal']
  },
  {
    id: '2',
    name: 'Tailored Wool Overcoat',
    price: 580,
    category: 'Outerwear',
    image: 'https://images.unsplash.com/photo-1544022613-e87ce7556f1d?auto=format&fit=crop&q=80&w=800',
    description: 'A timeless silhouette crafted from premium Italian wool. Structured shoulders and a sleek finish make this the ultimate statement piece.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Midnight Blue', 'Camel', 'Black']
  },
  {
    id: '3',
    name: 'Modern Linen Shirt',
    price: 120,
    category: 'Menswear',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    description: 'Breathable European linen with a contemporary cut. Features a hidden button-down collar and natural coconut shell buttons.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Sage', 'Sky Blue']
  },
  {
    id: '4',
    name: 'Silk Slip Dress',
    price: 320,
    category: 'Womenswear',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800',
    description: 'Elegance in simplicity. Our 100% mulberry silk slip dress features adjustable straps and a flattering bias cut.',
    sizes: ['XS', 'S', 'M'],
    colors: ['Champagne', 'Emerald', 'Black']
  },
  {
    id: '5',
    name: 'Raw Denim Jacket',
    price: 185,
    category: 'Outerwear',
    image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&q=80&w=800',
    description: 'Heavyweight selvedge denim built to age beautifully. Classic trucker style with modernized proportions.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Indigo', 'Washed Grey']
  },
  {
    id: '6',
    name: 'Leather Weekend Bag',
    price: 450,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=800',
    description: 'Full-grain pebble leather travel bag. Features brass hardware and a dedicated compartment for laptops and accessories.',
    sizes: ['OS'],
    colors: ['Tan', 'Dark Brown']
  },
  {
    id: '7',
    name: 'Chunky Knit Cardigan',
    price: 160,
    category: 'Womenswear',
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&q=80&w=800',
    description: 'Hand-knitted aesthetic with sustainable merino wool. A warm companion for cooler transitions.',
    sizes: ['S', 'M', 'L'],
    colors: ['Cream', 'Sage']
  },
  {
    id: '8',
    name: 'Minimalist Chelsea Boots',
    price: 295,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&q=80&w=800',
    description: 'Sleek leather boots with elasticated side panels. Durable rubber sole and refined toe box.',
    sizes: ['8', '9', '10', '11', '12'],
    colors: ['Black', 'Chocolate']
  }
];

export const CATEGORIES: Category[] = ['All', 'Menswear', 'Womenswear', 'Outerwear', 'Accessories'];
