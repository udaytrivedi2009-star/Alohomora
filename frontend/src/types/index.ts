export interface Product {
  id: number;
  backendId?: string;
  vendorId?: string;
  storeName?: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  image: string;
  description: string;
  featured?: boolean;
  isNew?: boolean;
  stock?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerOrder {
  id: string;
  backendId?: string;
  date: string;
  items: CartItem[];
  total: number;
  status: "Placed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  address: string;
}

export interface Customer {
  id?: string;
  name: string;
  email: string;
  phone?: string;
}
