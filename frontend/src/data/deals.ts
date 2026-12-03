import type { Product } from "../types";
import { products } from "./products";

export interface DealOfTheDay {
  product: Product;
  sold: number;
  remaining: number;
}

/*
  Mock deals data.

  Later, replace this with data received
  from your backend deals API.
*/

const dealProducts: Product[] = [
  { ...products[0], oldPrice: 1999, price: 1499 },
  { ...products[1], oldPrice: 2999, price: 2299 },
  { ...products[3], oldPrice: 799, price: 599 },
  { ...products[6], oldPrice: 1299, price: 999 },
  { ...products[10], oldPrice: 599, price: 499 },
];

export const dealsOfTheDay: DealOfTheDay[] = dealProducts.map(
  (product, index) => ({
    product,
    sold: [12, 18, 9, 21, 12][index],
    remaining: [8, 5, 11, 4, 8][index],
  })
);