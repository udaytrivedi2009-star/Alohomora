
import { useMemo, useState, type CSSProperties } from "react";
import {
  Search,
  Star,
  ArrowRight,
  Handshake,
  Store,
} from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

const vendors = [
  {
    id: 1,
    name: "Tech World",
    category: "Electronics",
    description: "Discover everyday technology, gadgets and accessories.",
    rating: 4.8,
    initials: "TW",
  },
  {
    id: 2,
    name: "Style Avenue",
    category: "Fashion",
    description: "Everyday clothing and accessories for your personal style.",
    rating: 4.6,
    initials: "SA",
  },
  {
    id: 3,
    name: "The Cozy Home",
    category: "Home & Living",
    description: "Thoughtful home decor and useful lifestyle essentials.",
    rating: 4.7,
    initials: "CH",
  },
  {
    id: 4,
    name: "Glow & Care",
    category: "Beauty",
    description: "Beauty and personal-care products for everyday routines.",
    rating: 4.5,
    initials: "GC",
  },
  {
    id: 5,
    name: "Active Life",
    category: "Sports",
    description: "Products to support movement, fitness and active living.",
    rating: 4.6,
    initials: "AL",
  },
  {
    id: 6,
    name: "Readers' Corner",
    category: "Books",
    description: "Books and reading essentials for curious minds.",
    rating: 4.9,
    initials: "RC",
  },
];

export default function VendorsPage() {
  const [search, setSearch] = useState("");

  const filteredVendors = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return vendors;

    return vendors.filter((vendor) =>
      `${vendor.name} ${vendor.category} ${vendor.description}`
        .toLowerCase()
        .includes(query)
    );
  }, [search]);

  return (
    <div className="storefront-page vendors-page">
      <Navbar />

      <main className="store-container vendors-page-content">

        {/* AUTOMATIC 3D VENDOR CAROUSEL */}
        <section className="vendor-showcase">
          <div className="vendor-carousel-scene">
            <div className="vendor-carousel-track">
              {vendors.map((vendor, index) => (
                <article
                  className="vendor-carousel-card"
                  key={vendor.id}
                  style={
                    {
                      "--card-index": index,
                    } as CSSProperties
                  }
                >
                  <div className="vendor-carousel-card-inner">
                    <div className="vendor-avatar">
                      <span>{vendor.initials}</span>
                    </div>

                    <span className="vendor-category">
                      {vendor.category}
                    </span>

                    <h2>{vendor.name}</h2>

                    <p>{vendor.description}</p>

                    <div className="vendor-carousel-rating">
                      <Star size={21} fill="currentColor" />
                      <strong>{vendor.rating.toFixed(1)}</strong>
                      <span>Rating</span>
                    </div>

                    <Link
                      to={`/shop?category=${encodeURIComponent(
                        vendor.category
                      )}`}
                      className="vendor-carousel-link"
                    >
                      Explore Store <ArrowRight size={19} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="vendor-showcase-caption">
            <span />
            Discover our trusted marketplace partners
            <span />
          </div>
        </section>

        {/* EXISTING VENDOR SEARCH */}
        <section className="vendor-intro">
          <span className="store-eyebrow">OUR COMMUNITY</span>
          <h1>Explore Our Vendors</h1>
          <p>Find sellers by name or product category.</p>
        </section>

        <div className="vendor-search">
          <Search size={20} />

          <input
            type="search"
            placeholder="Search vendors or categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search vendors"
          />

          {search && (
            <button
              type="button"
              className="vendor-clear-search"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </div>

        {/* EXISTING VENDOR CARDS */}
        <div className="vendor-results-heading">
          <h3>Our Selling Partners</h3>
          <span>{filteredVendors.length} vendors</span>
        </div>

        <div className="vendor-grid">
          {filteredVendors.length > 0 ? (
            filteredVendors.map((vendor) => (
              <article className="vendor-card" key={vendor.id}>
                <div className="vendor-card-top">
                  <div className="vendor-avatar">
                    <span>{vendor.initials}</span>
                  </div>

                  <span className="vendor-category">
                    {vendor.category}
                  </span>
                </div>

                <h3>{vendor.name}</h3>
                <p>{vendor.description}</p>

                <div className="vendor-card-bottom">
                  <span className="vendor-rating">
                    <Star size={16} fill="currentColor" />
                    {vendor.rating.toFixed(1)}
                    <span className="vendor-rating-caption">
                      Rating
                    </span>
                  </span>

                  <Link
                    to={`/shop?category=${encodeURIComponent(
                      vendor.category
                    )}`}
                    className="vendor-explore-link"
                  >
                    Explore <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <div className="vendor-empty-state">
              <Store size={35} />
              <h3>No vendors found</h3>
              <p>Try searching for another vendor or category.</p>

              <button
                type="button"
                className="store-primary-button"
                onClick={() => setSearch("")}
              >
                Show all vendors
              </button>
            </div>
          )}
        </div>

        {/* EXISTING APPLY SECTION */}
        <section className="vendor-apply-section">
          <div className="vendor-apply-icon">
            <Handshake size={34} />
          </div>

          <div className="vendor-apply-copy">
            <span className="store-eyebrow">GROW WITH US</span>
            <h2>Want to Become a Vendor?</h2>
            <p>
              Are you a seller looking to reach more customers?
              Join our marketplace and grow your business with us.
            </p>
          </div>

          <a
            className="store-primary-button"
            href="mailto:vendors@example.com?subject=Vendor%20Application"
          >
            Apply Now <ArrowRight size={17} />
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}
