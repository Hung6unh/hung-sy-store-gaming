export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  specifications: Record<string, string>;
  image: string;
  benchmark: Record<string, string | number>;
  aiDescription: string;
  tags: string[];
  brand: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  paymentMethod: 'COD' | 'TRANSFER';
  items: CartItem[];
  totalAmount: number;
  createdAt: string;
  status: 'PENDING' | 'SUCCESS' | 'PROCESSING';
}

export interface SheetRow {
  rowId: number;
  customerName: string;
  phone: string;
  email: string;
  orderedItems: string;
  totalAmount: string;
  timestamp: string;
  status: string;
}

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  timestamp: string;
  type: 'CUSTOMER' | 'ADMIN';
  simulated: boolean;
  status: 'SENT' | 'SIMULATED' | 'ERROR';
}
