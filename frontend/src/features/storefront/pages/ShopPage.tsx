
import { useMemo, useState } from "react";
import { SlidersHorizontal, LayoutGrid, List } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { categories } from "../../../data/products";
import { useShop } from "../../../store/ShopContext";

export default function ShopPage() {
  const { catalogProducts: products } = useShop();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (search.trim()) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sortBy === "low-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "high-low") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "newest") {
      result.sort(
        (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
      );
    }

    return result;
  }, [products, selectedCategory, sortBy, search]);

  return (
    <div className="storefront-page">
      <Navbar />

      <main className="store-container shop-page-content">
        <div className="store-section-heading">
          <div>
            <span className="store-eyebrow">THE COLLECTION</span>
            <h1>Shop All Products</h1>
            <p>Discover something you'll love.</p>
          </div>

          <span className="store-result-count">
            {filteredProducts.length} products
          </span>
        </div>

        <div className="shop-toolbar">
          <div className="shop-search">
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="shop-toolbar-right">
            <label className="sort-control">
              <SlidersHorizontal size={17} />
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest first</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>

            <button
              className={`view-button ${view === "grid" ? "active" : ""}`}
              onClick={() => setView("grid")}
              aria-label="Grid view"
              type="button"
            >
              <LayoutGrid size={18} />
            </button>

            <button
              className={`view-button ${view === "list" ? "active" : ""}`}
              onClick={() => setView("list")}
              aria-label="List view"
              type="button"
            >
              <List size={18} />
            </button>
          </div>
        </div>

        <div className="shop-layout">
          <aside className="shop-sidebar">
            <h3>Categories</h3>

            <button
              className={`category-filter ${
                selectedCategory === "All" ? "selected" : ""
              }`}
              onClick={() => setSelectedCategory("All")}
              type="button"
            >
              All Products <span>{products.length}</span>
            </button>

            {categories.map((category) => {
              const count = products.filter(
                (product) => product.category === category.name
              ).length;

              return (
                <button
                  key={category.name}
                  className={`category-filter ${
                    selectedCategory === category.name ? "selected" : ""
                  }`}
                  onClick={() => setSelectedCategory(category.name)}
                  type="button"
                >
                  {category.name}
                  <span>{count}</span>
                </button>
              );
            })}
          </aside>

          <section
            className={`store-product-grid ${
              view === "list" ? "list-view" : ""
            }`}
          >
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="store-empty-state">
                <h3>No products found</h3>
                <p>Try another search or select a different category.</p>

                <button
                  className="store-primary-button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  type="button"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
