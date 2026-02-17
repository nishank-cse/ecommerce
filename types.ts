
export type Category = 'All' | 'Menswear' | 'Womenswear' | 'Accessories' | 'Outerwear';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  image: string;
  description: string;
  sizes: string[];
  colors: string[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface OrderDetails {
  id: string;
  items: CartItem[];
  total: number;
  paymentMethod: string;
  customer: {
    email: string;
    firstName: string;
    lastName: string;
  };
  date: Date;
}

export type AppView = 'shop' | 'checkout' | 'success';
