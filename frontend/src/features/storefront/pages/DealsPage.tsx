
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Tag,
  Zap,
  Gift,
  Sparkles,
  ArrowUpRight,
  Truck,
  Clock3,
  ChevronDown,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import PageBanner from "../../../components/PageBanner";
import { useShop } from "../../../store/ShopContext";

const dealIcons = [Zap, Gift, Sparkles, Tag];

const dealLabels = [
  "Flash Sale",
  "Weekend Bundle",
  "Limited-Time Picks",
  "Special Clearance",
];

const dealSummaries = [
  "Quick savings on customer favourites",
  "Lovely finds for your everyday needs",
  "A little something worth discovering",
  "Last chance to shop selected products",
];

export default function DealsPage() {
  const { catalogProducts: products } = useShop();
  const deals = products.filter(
    (product) => product.oldPrice && product.oldPrice > product.price
  );

  const [activeDeal, setActiveDeal] = useState(0);

  // Scroll reveal: reveal elements once and keep them visible permanently.
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(
      ".deals-page .deals-reveal"
    );

    if (!elements.length) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.classList.add("is-visible");
            observer.unobserve(element);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px 0px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [deals.length]);

  return (
    <div className="storefront-page deals-page">
      <style>{`
        /* =====================================
           SCROLL REVEAL
        ===================================== */

        .deals-page .deals-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity 650ms ease,
            transform 650ms cubic-bezier(.2,.7,.2,1);
        }

        .deals-page .deals-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .deals-page .deal-accordion-card.deals-reveal {
          transition:
            opacity 650ms ease,
            transform 650ms cubic-bezier(.2,.7,.2,1),
            box-shadow 350ms ease,
            border-color 350ms ease;
        }

        /* =====================================
           MAIN CONTAINER
        ===================================== */

        .deals-page .deals-accordion-page {
          width: min(1120px, calc(100% - 48px));
          margin: 0 auto;
          padding: 62px 0 75px;
          background: transparent;
          box-sizing: border-box;
        }

        /* =====================================
           SECTION HEADING
        ===================================== */

        .deals-page .deals-accordion-heading {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 30px;
        }

        .deals-page .deals-heading-icon {
          display: grid;
          flex: 0 0 56px;
          width: 56px;
          height: 56px;
          place-items: center;
          border: 1px solid #e1e7da;
          border-radius: 18px;
          background: #fff;
          color: #315b49;
          box-shadow: 0 8px 22px rgba(55,67,48,.07);
        }

        .deals-page .deals-accordion-heading > div:nth-child(2) {
          min-width: 0;
        }

        .deals-page .deals-accordion-heading .store-eyebrow {
          display: block;
          margin-bottom: 5px;
          color: #78917c;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .deals-page .deals-accordion-heading h2 {
          margin: 0 0 5px;
          color: #244b3d;
          font-family: Georgia, serif;
          font-size: clamp(28px, 3vw, 40px);
          line-height: 1.15;
        }

        .deals-page .deals-accordion-heading p {
          margin: 0;
          color: #73796d;
          font-size: 14px;
        }

        .deals-page .deals-total-pill {
          flex-shrink: 0;
          margin-left: auto;
          padding: 10px 16px;
          border: 1px solid #dce5d9;
          border-radius: 999px;
          background: rgba(255,255,255,.8);
          color: #496653;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        /* =====================================
           ACCORDION STACK
        ===================================== */

        .deals-page .deal-accordion-stack {
          display: flex;
          flex-direction: column;
          gap: 15px;
          width: 100%;
          padding: 8px 0 25px;
          perspective: 1200px;
        }

        .deals-page .deal-accordion-card {
          position: relative;
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e9e2d7;
          border-radius: 24px;
          background: #fff;
          box-shadow:
            0 12px 32px rgba(72,57,39,.09),
            0 2px 6px rgba(72,57,39,.035);
          transform: scale(.94);
          transform-origin: center center;
          opacity: .65;
          filter: saturate(.88);
          cursor: pointer;
          transition:
            transform 520ms cubic-bezier(.2,.85,.25,1),
            opacity 450ms ease,
            filter 450ms ease,
            box-shadow 520ms ease,
            border-color 350ms ease;
        }

        .deals-page .deal-accordion-card.is-active {
          z-index: 2;
          transform: scale(1);
          opacity: 1;
          filter: none;
          border-color: #d9e2d5;
          box-shadow:
            0 22px 48px rgba(58,73,57,.13),
            0 4px 12px rgba(72,57,39,.05);
          cursor: default;
        }

        .deals-page .deal-accordion-card:focus-visible {
          outline: 3px solid #c6a45b;
          outline-offset: 4px;
        }

        /* =====================================
           ACCORDION HEADER
        ===================================== */

        .deals-page .deal-accordion-top {
          display: flex;
          align-items: center;
          gap: 16px;
          width: 100%;
          min-height: 92px;
          padding: 18px 25px;
          box-sizing: border-box;
        }

        .deals-page .deal-accordion-icon {
          display: grid;
          flex: 0 0 50px;
          width: 50px;
          height: 50px;
          place-items: center;
          border-radius: 17px;
          background: #edf3ea;
          color: #315b49;
        }

        .deals-page .deal-accordion-title {
          flex: 1;
          min-width: 0;
        }

        .deals-page .deal-accordion-title h3 {
          margin: 0 0 5px;
          color: #294638;
          font-family: Georgia, serif;
          font-size: 20px;
          line-height: 1.2;
        }

        .deals-page .deal-accordion-title p {
          margin: 0;
          color: #7b8277;
          font-size: 12px;
          line-height: 1.4;
        }

        .deals-page .deal-accordion-discount {
          flex-shrink: 0;
          padding: 9px 14px;
          border: 1px solid #e8e2d6;
          border-radius: 999px;
          background: #f7f2e9;
          color: #8b6741;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .deals-page .deal-accordion-chevron {
          display: grid;
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          place-items: center;
          border-radius: 50%;
          background: #f0f4ec;
          color: #315b49;
        }

        .deals-page .deal-accordion-chevron svg {
          transition: transform 420ms cubic-bezier(.2,.85,.25,1);
        }

        .deals-page .deal-accordion-card.is-active
        .deal-accordion-chevron svg {
          transform: rotate(180deg);
        }

        /* =====================================
           EXPANDABLE CONTENT
        ===================================== */

        .deals-page .deal-accordion-content {
          display: grid;
          grid-template-columns: minmax(0,1.05fr) minmax(0,.95fr);
          gap: 28px;
          max-height: 0;
          padding: 0 25px;
          overflow: hidden;
          opacity: 0;
          transform: translateY(-10px);
          pointer-events: none;
          transition:
            max-height 650ms cubic-bezier(.2,.85,.25,1),
            padding 500ms ease,
            opacity 350ms ease,
            transform 500ms cubic-bezier(.2,.85,.25,1);
        }

        .deals-page .deal-accordion-content.content-open {
          max-height: 720px;
          padding: 0 25px 26px;
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        /* =====================================
           PRODUCT IMAGE
        ===================================== */

        .deals-page .deal-feature-image {
          position: relative;
          min-height: 310px;
          overflow: hidden;
          border-radius: 19px;
          isolation: isolate;
          background: #e7e1d5;
        }

        .deals-page .deal-feature-image > img {
          position: absolute;
          inset: 0;
          z-index: -2;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 700ms cubic-bezier(.2,.7,.2,1);
        }

        .deals-page .deal-accordion-card.is-active
        .deal-feature-image > img {
          transform: scale(1.045);
        }

        .deals-page .deal-image-shade {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            180deg,
            rgba(20,39,29,.08) 0%,
            rgba(20,39,29,.04) 45%,
            rgba(20,39,29,.72) 100%
          );
        }

        .deals-page .deal-image-discount {
          position: absolute;
          top: 17px;
          left: 17px;
          padding: 8px 13px;
          border: 1px solid rgba(255,255,255,.45);
          border-radius: 999px;
          background: rgba(255,255,255,.93);
          color: #315b49;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .5px;
        }

        /* =====================================
           FLOATING IMAGE LABELS
        ===================================== */

        .deals-page .deal-hotspot {
          position: absolute;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border: 1px solid rgba(255,255,255,.55);
          border-radius: 999px;
          background: rgba(255,255,255,.94);
          color: #315b49;
          box-shadow: 0 8px 20px rgba(0,0,0,.12);
          font-size: 11px;
          font-weight: 800;
          animation: dealHotspotFloat 4s ease-in-out infinite;
        }

        .deals-page .deal-hotspot > span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #78917c;
          box-shadow: 0 0 0 4px rgba(120,145,124,.17);
        }

        .deals-page .deal-hotspot-one {
          top: 34%;
          right: 17px;
        }

        .deals-page .deal-hotspot-two {
          top: 57%;
          left: 17px;
          animation-delay: -1.5s;
        }

        @keyframes dealHotspotFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        .deals-page .deal-image-bottom-pills {
          position: absolute;
          right: 15px;
          bottom: 16px;
          left: 15px;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .deals-page .deal-image-bottom-pills span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 11px;
          border: 1px solid rgba(255,255,255,.35);
          border-radius: 999px;
          background: rgba(255,255,255,.94);
          color: #315b49;
          font-size: 10px;
          font-weight: 800;
        }

        /* =====================================
           PRODUCT DETAILS
        ===================================== */

        .deals-page .deal-feature-details {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          min-width: 0;
          padding: 10px 3px;
        }

        .deals-page .deal-feature-copy {
          min-width: 0;
        }

        .deals-page .deal-feature-copy .store-eyebrow {
          display: inline-block;
          margin-bottom: 10px;
          color: #78917c;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1.4px;
        }

        .deals-page .deal-feature-copy h4 {
          margin: 0 0 10px;
          color: #294638;
          font-family: Georgia, serif;
          font-size: clamp(22px, 2.5vw, 30px);
          line-height: 1.2;
        }

        .deals-page .deal-feature-copy > p {
          margin: 0 0 18px;
          color: #73796d;
          font-size: 13px;
          line-height: 1.7;
        }

        .deals-page .deal-feature-pricing {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .deals-page .deal-feature-pricing strong {
          color: #244b3d;
          font-size: 25px;
          font-weight: 900;
        }

        .deals-page .deal-feature-pricing del {
          color: #a5a69e;
          font-size: 14px;
        }

        .deals-page .deal-feature-pricing span {
          padding: 6px 10px;
          border-radius: 999px;
          background: #f5e8de;
          color: #a75b43;
          font-size: 11px;
          font-weight: 900;
        }

        .deals-page .deal-explore-button {
          display: inline-flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 43px;
          padding: 0 17px;
          border-radius: 999px;
          background: #244b3d;
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          transition: transform .2s ease, background .2s ease;
        }

        .deals-page .deal-explore-button:hover {
          transform: translateY(-2px);
          background: #183b2e;
        }

        .deals-page .deal-explore-button:focus-visible {
          outline: 3px solid #c6a45b;
          outline-offset: 3px;
        }

        /* =====================================
           EMPTY STATE
        ===================================== */

        .deals-page .store-empty-state {
          padding: 45px 20px;
          border: 1px solid #e9e2d7;
          border-radius: 22px;
          background: #fff;
          text-align: center;
        }

        .deals-page .store-empty-state h3 {
          color: #294638;
          font-family: Georgia, serif;
        }

        .deals-page .store-empty-state p {
          color: #73796d;
        }

        /* =====================================
           TABLET
        ===================================== */

        @media (max-width: 800px) {
          .deals-page .deals-accordion-page {
            width: min(100% - 32px, 680px);
            padding-top: 45px;
            padding-bottom: 60px;
          }

          .deals-page .deal-accordion-content,
          .deals-page .deal-accordion-content.content-open {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .deals-page .deal-feature-image {
            min-height: 280px;
          }

          .deals-page .deal-feature-details {
            flex-wrap: wrap;
          }
        }

        /* =====================================
           MOBILE
        ===================================== */

        @media (max-width: 560px) {
          .deals-page .deals-accordion-page {
            width: calc(100% - 24px);
            padding-top: 32px;
            padding-bottom: 45px;
          }

          .deals-page .deals-accordion-heading {
            align-items: flex-start;
            gap: 12px;
            flex-wrap: wrap;
          }

          .deals-page .deals-heading-icon {
            flex-basis: 44px;
            width: 44px;
            height: 44px;
          }

          .deals-page .deals-accordion-heading h2 {
            font-size: 26px;
          }

          .deals-page .deals-accordion-heading p {
            font-size: 12px;
          }

          .deals-page .deals-total-pill {
            margin-left: 56px;
            margin-top: -5px;
          }

          .deals-page .deal-accordion-stack {
            gap: 12px;
          }

          .deals-page .deal-accordion-card {
            border-radius: 19px;
          }

          .deals-page .deal-accordion-top {
            min-height: 76px;
            gap: 10px;
            padding: 13px;
          }

          .deals-page .deal-accordion-icon {
            flex-basis: 39px;
            width: 39px;
            height: 39px;
          }

          .deals-page .deal-accordion-title h3 {
            font-size: 15px;
          }

          .deals-page .deal-accordion-title p {
            font-size: 10px;
          }

          .deals-page .deal-accordion-discount {
            max-width: 90px;
            padding: 7px 8px;
            font-size: 9px;
            white-space: normal;
            text-align: center;
          }

          .deals-page .deal-accordion-chevron {
            flex-basis: 29px;
            width: 29px;
            height: 29px;
          }

          .deals-page .deal-accordion-content,
          .deals-page .deal-accordion-content.content-open {
            padding-right: 13px;
            padding-left: 13px;
          }

          .deals-page .deal-accordion-content.content-open {
            padding-bottom: 16px;
          }

          .deals-page .deal-feature-image {
            min-height: 230px;
            border-radius: 15px;
          }

          .deals-page .deal-hotspot {
            padding: 7px 9px;
            font-size: 9px;
          }

          .deals-page .deal-image-bottom-pills {
            gap: 6px;
          }

          .deals-page .deal-image-bottom-pills span {
            padding: 7px 8px;
            font-size: 9px;
          }

          .deals-page .deal-feature-copy h4 {
            font-size: 23px;
          }

          .deals-page .deal-feature-details {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        /* =====================================
           ACCESSIBILITY
        ===================================== */

        @media (prefers-reduced-motion: reduce) {
          .deals-page .deals-reveal,
          .deals-page .deals-reveal.is-visible {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .deals-page .deal-accordion-card,
          .deals-page .deal-accordion-content,
          .deals-page .deal-accordion-chevron svg,
          .deals-page .deal-feature-image > img {
            transition: none !important;
          }

          .deals-page .deal-hotspot {
            animation: none !important;
          }
        }
      `}</style>

      <Navbar />

      <PageBanner
        eyebrow="SPECIAL OFFERS"
        title="Little Treats, Lovely Prices"
        description="Explore selected products at special prices. Find your favourites while these offers last."
        buttonText="Explore Deals"
        buttonLink="#deals"
      />

      <main className="deals-accordion-page" id="deals">
        <div className="deals-accordion-heading deals-reveal">
          <div className="deals-heading-icon">
            <Tag size={25} />
          </div>

          <div>
            <span className="store-eyebrow">SPECIAL PICKS</span>
            <h2>Deals You'll Love</h2>
            <p>Hover over a deal to reveal something lovely.</p>
          </div>

          <span className="deals-total-pill">
            {deals.length} exclusive offers
          </span>
        </div>

        {deals.length > 0 ? (
          <div className="deal-accordion-stack">
            {deals.map((product, index) => {
              const Icon = dealIcons[index % dealIcons.length];
              const isActive = activeDeal === index;

              const discount = Math.round(
                ((product.oldPrice! - product.price) / product.oldPrice!) * 100
              );

              return (
                <article
                  key={product.id}
                  className={`deal-accordion-card deals-reveal ${
                    isActive ? "is-active" : "is-inactive"
                  }`}
                  style={{
                    transitionDelay: `${Math.min(index * 70, 280)}ms`,
                  }}
                  onMouseEnter={() => setActiveDeal(index)}
                  onFocus={() => setActiveDeal(index)}
                  onClick={() => setActiveDeal(index)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setActiveDeal(index);
                    }
                  }}
                >
                  <div className="deal-accordion-top">
                    <span className="deal-accordion-icon">
                      <Icon size={23} />
                    </span>

                    <div className="deal-accordion-title">
                      <h3>{dealLabels[index % dealLabels.length]}</h3>
                      <p>
                        {isActive
                          ? product.name
                          : dealSummaries[index % dealSummaries.length]}
                      </p>
                    </div>

                    <span className="deal-accordion-discount">
                      Up to {discount}% Off
                    </span>

                    <span className="deal-accordion-chevron">
                      <ChevronDown size={20} />
                    </span>
                  </div>

                  <div
                    className={`deal-accordion-content ${
                      isActive ? "content-open" : ""
                    }`}
                    aria-hidden={!isActive}
                  >
                    <div className="deal-feature-image">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />

                      <span className="deal-image-shade" />

                      <span className="deal-image-discount">
                        {discount}% OFF
                      </span>

                      <span className="deal-hotspot deal-hotspot-one">
                        <span />
                        Premium pick
                      </span>

                      <span className="deal-hotspot deal-hotspot-two">
                        <span />
                        Customer favourite
                      </span>

                      <div className="deal-image-bottom-pills">
                        <span>
                          <Truck size={14} />
                          Free Shipping
                        </span>

                        <span>
                          <Clock3 size={14} />
                          Limited Offer
                        </span>
                      </div>
                    </div>

                    <div className="deal-feature-details">
                      <div className="deal-feature-copy">
                        <span className="store-eyebrow">SPECIAL PRICE</span>

                        <h4>{product.name}</h4>

                        <p>{product.description}</p>

                        <div className="deal-feature-pricing">
                          <strong>
                            ₹{product.price.toLocaleString("en-IN")}
                          </strong>

                          <del>
                            ₹{product.oldPrice!.toLocaleString("en-IN")}
                          </del>

                          <span>Save {discount}%</span>
                        </div>

                        <Link
                          to={`/products/${product.id}`}
                          className="deal-explore-button"
                          onClick={(event) => event.stopPropagation()}
                        >
                          Explore Product
                          <ArrowUpRight size={17} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="store-empty-state deals-reveal">
            <h3>No deals available right now</h3>
            <p>Check back soon for new special offers.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
