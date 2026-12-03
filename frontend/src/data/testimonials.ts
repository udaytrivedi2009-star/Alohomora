export interface CustomerTestimonial {
  id: string;
  name: string;
  city: string;
  quote: string;
  rating: 5;
}

export const customerTestimonials: CustomerTestimonial[] = [
  {
    id: "ananya-sharma",
    name: "Ananya Sharma",
    city: "Mumbai",
    quote:
      "Beautiful finds, smooth checkout and delivery right on time. Shopping feels effortless.",
    rating: 5,
  },
  {
    id: "riya-mehta",
    name: "Riya Mehta",
    city: "Pune",
    quote:
      "I love discovering products from different sellers in one lovely place.",
    rating: 5,
  },
  {
    id: "aarav-kulkarni",
    name: "Aarav Kulkarni",
    city: "Bengaluru",
    quote:
      "The experience is simple, the collection is thoughtful and the prices are great.",
    rating: 5,
  },
];