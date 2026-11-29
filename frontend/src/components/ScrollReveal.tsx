
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const REVEAL_SELECTORS = [
  /* Homepage */
  ".home-content > section",
  ".home-hero",
  ".hero-benefits",
  ".category-section",
  ".category-strip",
  ".category-tile",
  ".trending-section",
  ".trending-card",

  /* Shop, Deals and Arrivals */
  ".storefront-page .store-container",
  ".storefront-page .store-section-heading",
  ".storefront-page .shop-toolbar",
  ".storefront-page .shop-layout",
  ".storefront-page .shop-sidebar",
  ".storefront-page .store-product-grid > *",
  ".storefront-page .deals-grid > *",
  ".storefront-page .arrivals-layout > *",
  ".storefront-page .arrivals-layout .product-grid > *",
  ".storefront-page .product-card",

  /* Other storefront sections */
  ".page-content > section",
  ".page-content > div",
  ".store-section",
  ".vendor-showcase",
  ".vendor-intro",
  ".vendor-search",
  ".vendor-results-heading",
  ".vendor-card",
  ".vendor-apply-section",

  /* About page */
  ".about-hero",
  ".about-section",
  ".about-values",
  ".about-value-card",
];

export default function ScrollReveal() {
  const location = useLocation();

  useEffect(() => {
    const selector = REVEAL_SELECTORS.join(",");
    const observed = new WeakSet<Element>();

    let observer: IntersectionObserver | null = null;

    const revealImmediately = (element: HTMLElement) => {
      element.classList.remove("alo-reveal");
      element.classList.add("alo-reveal-visible");
    };

    const observeElements = (root: ParentNode = document) => {
      const elements = root.querySelectorAll<HTMLElement>(selector);

      elements.forEach((element, index) => {
        if (observed.has(element)) return;

        observed.add(element);

        if (!observer) {
          revealImmediately(element);
          return;
        }

        element.classList.remove("alo-reveal-visible");
        element.classList.add("alo-reveal");

        element.style.setProperty(
          "--alo-reveal-delay",
          `${(index % 5) * 65}ms`
        );

        observer.observe(element);
      });
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("alo-reveal-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.06,
          rootMargin: "0px 0px -35px 0px",
        }
      );
    }

    observeElements();

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            if (node.matches(selector)) {
              observeElements(node.parentElement ?? document);
            } else {
              observeElements(node);
            }
          }
        });
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      mutationObserver.disconnect();
      observer?.disconnect();
    };
  }, [location.pathname, location.search]);

  return null;
}
