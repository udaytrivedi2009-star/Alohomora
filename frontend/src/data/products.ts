
import type { Product } from "../types";

export const categories = [
  {
    name: "Electronics",
    emoji: "🎧",
    description: "Gadgets and accessories"
  },
  {
    name: "Fashion",
    emoji: "👕",
    description: "Everyday style"
  },
  {
    name: "Home & Living",
    emoji: "🏠",
    description: "Make home beautiful"
  },
  {
    name: "Beauty",
    emoji: "✨",
    description: "Care and cosmetics"
  },
  {
    name: "Sports",
    emoji: "🏸",
    description: "Move and play"
  },
  {
    name: "Books",
    emoji: "📚",
    description: "Stories and learning"
  }
];

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    category: "Electronics",
    price: 1499,
    oldPrice: 1999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    description: "Comfortable wireless headphones with rich sound and long battery life.",
    featured: true
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "Electronics",
    price: 2299,
    oldPrice: 2999,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    description: "A versatile smartwatch for everyday activity and notifications.",
    featured: true,
    isNew: true
  },
  {
    id: 3,
    name: "Classic White Sneakers",
    category: "Fashion",
    price: 1799,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    description: "Minimal everyday sneakers designed for comfort and easy styling.",
    featured: true
  },
  {
    id: 4,
    name: "Casual Cotton T-Shirt",
    category: "Fashion",
    price: 599,
    oldPrice: 799,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    description: "Soft cotton tee with a relaxed fit for everyday wear.",
    isNew: true
  },
  {
    id: 5,
    name: "Ceramic Table Lamp",
    category: "Home & Living",
    price: 1199,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",
    description: "A warm, elegant lamp to add a cosy touch to your room.",
    featured: true
  },
  {
    id: 6,
    name: "Decorative Cushion Set",
    category: "Home & Living",
    price: 899,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700",
    description: "A set of soft decorative cushions for your living space.",
    isNew: true
  },
  {
    id: 7,
    name: "Daily Skin Care Kit",
    category: "Beauty",
    price: 999,
    oldPrice: 1299,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",
    description: "A simple daily skincare collection for your routine.",
    featured: true
  },
  {
    id: 8,
    name: "Yoga Mat",
    category: "Sports",
    price: 749,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=700",
    description: "A grippy exercise mat for yoga, stretching and workouts.",
    isNew: true
  },
  {
    id: 9,
    name: "The Art of Reading",
    category: "Books",
    price: 399,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700",
    description: "An inspiring read for curious minds and lifelong learners.",
    featured: true
  },
  {
    id: 10,
    name: "Travel Backpack",
    category: "Fashion",
    price: 1399,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
    description: "A practical backpack with space for daily essentials.",
    isNew: true
  },
  {
    id: 11,
    name: "Insulated Water Bottle",
    category: "Sports",
    price: 499,
    rating: 4.0,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    description: "Reusable bottle to keep your drink close throughout the day."
  },
  {
    id: 12,
    name: "Desk Organiser",
    category: "Home & Living",
    price: 649,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=700",
    description: "Keep your workspace tidy with this compact organiser."
  }
];
