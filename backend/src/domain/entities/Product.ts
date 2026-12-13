export type ProductStatus = 'active' | 'draft' | 'archived';
export const PRODUCT_STATUSES: ProductStatus[] = ['active', 'draft', 'archived'];

export interface ProductImage {
  url: string;
  publicId?: string;
}

export interface ProductRecord {
  id: string;
  vendorId: string; // the vendor's User _id (same value the JWT carries)
  categoryId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: ProductImage[];
  status: ProductStatus;
  ratingAvg: number;
  ratingCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

/** Pure domain entity with validation. */
export class Product {
  public readonly vendorId: string;
  public readonly categoryId: string;
  public readonly name: string;
  public readonly description: string;
  public readonly price: number;
  public readonly stock: number;
  public readonly images: ProductImage[];
  public readonly status: ProductStatus;

  constructor(props: {
    vendorId: string; categoryId: string; name: string; description?: string;
    price: number; stock: number; images?: ProductImage[]; status?: ProductStatus;
  }) {
    const name = (props.name ?? '').trim();
    if (!props.vendorId) throw new Error('vendorId is required');
    if (!props.categoryId) throw new Error('categoryId is required');
    if (name.length < 2 || name.length > 120) throw new Error('Product name must be 2-120 characters');
    if (typeof props.price !== 'number' || Number.isNaN(props.price) || props.price < 0)
      throw new Error('Price must be a number >= 0');
    if (!Number.isInteger(props.stock) || props.stock < 0) throw new Error('Stock must be an integer >= 0');
    const status = props.status ?? 'active';
    if (!PRODUCT_STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
    for (const img of props.images ?? []) {
      if (!/^https?:\/\//.test(img.url)) throw new Error('Image url must start with http(s)://');
    }
    this.vendorId = props.vendorId;
    this.categoryId = props.categoryId;
    this.name = name;
    this.description = (props.description ?? '').trim();
    this.price = props.price;
    this.stock = props.stock;
    this.images = props.images ?? [];
    this.status = status;
  }
}
