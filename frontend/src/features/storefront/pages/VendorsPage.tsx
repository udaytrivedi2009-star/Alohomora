
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

const vendors = [
  {
    id: 1,
    name: "FASHIONHUB",
    rating: "4.8 (12K+ REVIEWS)",
    logo: "♧",
    color: "#111111",
    textColor: "#ffffff",
  },
  {
    id: 2,
    name: "BEAUTYBLOOM",
    rating: "4.7 (8K+ REVIEWS)",
    logo: "❀",
    color: "#eaa1bd",
    textColor: "#ffffff",
  },
  {
    id: 3,
    name: "HOMEESSENTIALS",
    rating: "4.8 (10K+ REVIEWS)",
    logo: "⌂",
    color: "#ffffff",
    textColor: "#111111",
  },
  {
    id: 4,
    name: "TECHWORLD",
    rating: "4.7 (9K+ REVIEWS)",
    logo: "▣",
    color: "#252f38",
    textColor: "#ffffff",
  },
  {
    id: 5,
    name: "SPORTSPRO",
    rating: "4.7 (9K+ REVIEWS)",
    logo: "🏃",
    color: "#ffffff",
    textColor: "#0786d1",
  },
  {
    id: 6,
    name: "GREENLIFE",
    rating: "4.7 (6K+ REVIEWS)",
    logo: "🌿",
    color: "#ffffff",
    textColor: "#24753a",
  },
];

export default function VendorsPage() {
  const [search, setSearch] = useState("");

  const filteredVendors = useMemo(() => {
    return vendors.filter((vendor) =>
      vendor.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <div className="site-shell page-vendors">
      <Navbar />

      <main className="page-content">
        <section className="vendors-banner">
          <h1>Our Trusted Vendors</h1>
          <p>SHOP FROM VERIFIED AND TRUSTED SELLERS</p>

          <input
            className="vendor-search"
            type="search"
            placeholder="⌕   SEARCH VENDORS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search vendors"
          />
        </section>

        <section className="vendor-grid">
          {filteredVendors.map((vendor) => (
            <article className="vendor-card" key={vendor.id}>
              <div
                className="vendor-logo"
                style={{
                  background: vendor.color,
                  color: vendor.textColor,
                }}
              >
                {vendor.logo}
              </div>

              <h2>{vendor.name}</h2>

              <p className="vendor-rating">
                <span className="star">★</span> {vendor.rating}
              </p>

              <Link to="/shop" className="alo-button">
                Visit Store →
              </Link>
            </article>
          ))}

          {filteredVendors.length === 0 && (
            <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>
              No vendors match your search.
            </p>
          )}
        </section>

        <section className="become-vendor">
          <div>
            <h2>♧ &nbsp; Become a Vendor</h2>
            <p>GROW YOUR BUSINESS WITH ALOHOMORA</p>
          </div>

          <Link to="/register" className="alo-button">
            APPLY NOW →
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
