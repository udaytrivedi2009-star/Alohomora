
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { products } from "../../../data/products";

const categories = [
  { name: "Electronics", icon: "▣" },
  { name: "Fashion", icon: "⌂" },
  { name: "Home & Living", icon: "⌂" },
  { name: "Beauty", icon: "♧" },
  { name: "Sports", icon: "⚒" },
  { name: "Books", icon: "▤" },
];

export default function ShopPage() {
  const [params, setParams] = useSearchParams();

  const [category, setCategory] = useState(
    params.get("category") || "All"
  );
  const [sort, setSort] = useState("default");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter(
        (product) =>
          product.category.toLowerCase() === category.toLowerCase()
      );
    }

    const search = params.get("search");
    if (search) {
      result = result.filter((product) =>
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [category, sort, params]);

  function chooseCategory(value: string) {
    setCategory(value);

    const next = new URLSearchParams(params);
    if (value === "All") next.delete("category");
    else next.set("category", value);

    setParams(next);
  }

  return (
    <div className="site-shell page-shop">
      <Navbar />

      <main className="page-content">
        <section
          className="shop-banner"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1544816155-12df9643f363?w=1400')",
          }}
        >
          <div>
            <h1>Shop Our Products</h1>
            <p>Discover amazing products from trusted vendors</p>
            <Link to="/shop" className="alo-button">SHOP NOW →</Link>
          </div>
        </section>

        <section className="shop-layout">
          <aside className="category-sidebar">
            <h2 className="sidebar-title">CATEGORIES</h2>

            <ul className="sidebar-list">
              <li>
                <a
                  href="#all"
                  onClick={(e) => {
                    e.preventDefault();
                    chooseCategory("All");
                  }}
                >
                  <span>▦</span> ALL PRODUCTS
                </a>
              </li>

              {categories.map((item) => (
                <li key={item.name}>
                  <a
                    href={`#${item.name}`}
                    onClick={(e) => {
                      e.preventDefault();
                      chooseCategory(item.name);
                    }}
                  >
                    <span>{item.icon}</span>
                    {item.name.toUpperCase()}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <div>
            <div className="shop-toolbar">
              <select
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="default">SORT BY: POPULARITY</option>
                <option value="low">PRICE: LOW TO HIGH</option>
                <option value="high">PRICE: HIGH TO LOW</option>
                <option value="rating">TOP RATED</option>
              </select>

              <button
                type="button"
                className="view-toggle"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
              >
                ▦
              </button>

              <button
                type="button"
                className="view-toggle"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
              >
                ☷
              </button>
            </div>

            {filteredProducts.length ? (
              <div
                className="product-grid"
                style={
                  view === "list"
                    ? { gridTemplateColumns: "1fr" }
                    : undefined
                }
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>No products found</h2>
                <p>Try selecting a different category.</p>
                <button
                  className="alo-button"
                  onClick={() => chooseCategory("All")}
                >
                  Show All Products
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
