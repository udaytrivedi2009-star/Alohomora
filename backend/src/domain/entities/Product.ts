export type ProductStatus = 'active' | 'draft' | 'out_of_stock';

export interface ProductProps {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  vendorId: string;
  images?: string[];
  status?: ProductStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Product {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly category: string;
  readonly stock: number;
  readonly vendorId: string;
  readonly images: string[];
  readonly status: ProductStatus;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(props: ProductProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description;
    this.price = props.price;
    this.category = props.category;
    this.stock = props.stock;
    this.vendorId = props.vendorId;
    this.images = props.images ?? [];
    this.status = props.status ?? 'active';
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
