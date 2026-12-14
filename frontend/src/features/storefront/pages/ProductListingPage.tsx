
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { useShop } from "../../../store/ShopContext";

const PRODUCTS_PER_PAGE = 9;

export default function ProductListingPage() {
  const { catalogProducts: products } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );

  const [sort, setSort] = useState("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("0");
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((product) => product.category))
    ),
  ];

  const highestPrice = Math.max(
    ...products.map((product) => product.price),
    0
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      result = result.filter((product) =>
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(searchTerm)
      );
    }

    if (category !== "All") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (minPrice !== "") {
      result = result.filter(
        (product) => product.price >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => product.price <= Number(maxPrice)
      );
    }

    if (minRating !== "0") {
      result = result.filter(
        (product) => product.rating >= Number(minRating)
      );
    }

    switch (sort) {
      case "low-high":
        result.sort((a, b) => a.price - b.price);
        break;

      case "high-low":
        result.sort((a, b) => b.price - a.price);
        break;

      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;

      case "newest":
        result.sort(
          (a, b) => Number(b.isNew) - Number(a.isNew)
        );
        break;

      default:
        break;
    }

    return result;
  }, [products, search, category, minPrice, maxPrice, minRating, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;

  const displayedProducts = filteredProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE
  );

  const updateURL = (
    nextSearch: string,
    nextCategory: string
  ) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextSearch.trim()) {
      nextParams.set("search", nextSearch.trim());
    } else {
      nextParams.delete("search");
    }

    if (nextCategory !== "All") {
      nextParams.set("category", nextCategory);
    } else {
      nextParams.delete("category");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
    updateURL(value, category);
  };

  const handleCategory = (value: string) => {
    setCategory(value);
    setCurrentPage(1);
    updateURL(search, value);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const changePage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "All" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    minRating !== "0" ||
    sort !== "default";

  return (
    <div className="products-page">
      <Navbar />

      <main className="products-container">
        <section className="products-heading">
          <div>
            <span className="section-eyebrow">OUR COLLECTION</span>
            <h1>Discover Products</h1>
            <p>
              Find the products you love, all in one place.
            </p>
          </div>
        </section>

        <section className="products-toolbar">
          <div className="products-search-box">
            <Search size={19} />

            <input
              type="search"
              placeholder="Search products, categories..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              aria-label="Search products"
            />

            {search && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="products-sort-box">
            <label htmlFor="product-sort">Sort by</label>

            <select
              id="product-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="default">Recommended</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </section>

        <div className="products-layout">
          <aside className="products-sidebar">
            <div className="filter-heading">
              <div>
                <SlidersHorizontal size={19} />
                <h3>Filters</h3>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="clear-filters-button"
              >
                <RotateCcw size={14} />
                Clear
              </button>
            </div>

            <div className="filter-section">
              <h4>Categories</h4>

              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={
                    category === item
                      ? "category-filter active"
                      : "category-filter"
                  }
                  onClick={() => handleCategory(item)}
                >
                  <span>{item}</span>

                  {category === item && (
                    <span className="filter-selected-dot" />
                  )}
                </button>
              ))}
            </div>

            <div className="filter-section">
              <h4>Price Range</h4>

              <div className="price-filter-inputs">
                <label>
                  <span>Minimum (₹)</span>
                  <input
                    type="number"
                    min="0"
                    max={highestPrice}
                    placeholder="0"
                    value={minPrice}
                    onChange={(event) => {
                      setMinPrice(event.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </label>

                <label>
                  <span>Maximum (₹)</span>
                  <input
                    type="number"
                    min="0"
                    placeholder={String(highestPrice)}
                    value={maxPrice}
                    onChange={(event) => {
                      setMaxPrice(event.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </label>
              </div>

              {minPrice !== "" &&
                maxPrice !== "" &&
                Number(minPrice) > Number(maxPrice) && (
                  <p className="filter-error">
                    Minimum price cannot exceed maximum price.
                  </p>
                )}
            </div>

            <div className="filter-section">
              <h4>Customer Rating</h4>

              <select
                className="rating-filter-select"
                value={minRating}
                onChange={(event) => {
                  setMinRating(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="0">All Ratings</option>
                <option value="3">3★ and above</option>
                <option value="4">4★ and above</option>
                <option value="4.5">4.5★ and above</option>
              </select>
            </div>
          </aside>

          <section className="products-results">
            <div className="products-results-heading">
              <div>
                <h2>
                  {category === "All" ? "All Products" : category}
                </h2>

                <span>
                  Showing {filteredProducts.length > 0 ? startIndex + 1 : 0}
                  {"–"}
                  {Math.min(
                    startIndex + PRODUCTS_PER_PAGE,
                    filteredProducts.length
                  )}
                  {" "}of {filteredProducts.length} products
                </span>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="mobile-clear-filters"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>

            {displayedProducts.length > 0 ? (
              <>
                <div className="listing-product-grid">
                  {displayedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    className="products-pagination"
                    aria-label="Product pages"
                  >
                    <button
                      type="button"
                      onClick={() => changePage(safeCurrentPage - 1)}
                      disabled={safeCurrentPage === 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        type="button"
                        key={page}
                        className={
                          safeCurrentPage === page ? "active" : ""
                        }
                        onClick={() => changePage(page)}
                        aria-current={
                          safeCurrentPage === page ? "page" : undefined
                        }
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => changePage(safeCurrentPage + 1)}
                      disabled={safeCurrentPage === totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <div className="empty-products">
                <PackageSearch size={45} />

                <h3>No products found</h3>

                <p>
                  We couldn't find products matching your filters.
                  Try changing your search or price range.
                </p>

                <button type="button" onClick={clearFilters}>
                  Clear All Filters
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
