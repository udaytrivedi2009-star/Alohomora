
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const revealSelectors = [
  ".page-content > section",
  ".product-card",
  ".trending-card",
  ".category-tile",
  ".benefit",
  ".vendor-card",
  ".become-vendor",
  ".shop-toolbar",
  ".category-sidebar",
];

export default function ScrollReveal() {
  const location = useLocation();

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(
      revealSelectors.join(",")
    );

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("alo-reveal-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement;

          if (entry.isIntersecting) {
            element.classList.add("alo-reveal-visible");
          } else {
            element.classList.remove("alo-reveal-visible");
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element, index) => {
      element.classList.add("alo-reveal");

      // Small stagger between nearby cards.
      element.style.setProperty(
        "--alo-reveal-delay",
        `${(index % 5) * 75}ms`
      );

      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  return null;
}
