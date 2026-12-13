
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import type { PointerEvent } from "react";
import type { Product } from "../types";

interface TrendingCarouselProps {
  products: Product[];
}

export default function TrendingCarousel({
  products,
}: TrendingCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;

    if (!track || products.length === 0) return;

    const speed = 75;

    const animate = (time: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
      }

      const elapsed = Math.min(
        (time - lastTimeRef.current) / 1000,
        0.05
      );

      lastTimeRef.current = time;

      if (!pausedRef.current) {
        const loopPoint = track.scrollWidth / 2;

        if (loopPoint > 0) {
          track.scrollLeft += speed * elapsed;

          if (track.scrollLeft >= loopPoint) {
            track.scrollLeft -= loopPoint;
          }
        }
      }

      animationRef.current =
        window.requestAnimationFrame(animate);
    };

    const pause = () => {
      pausedRef.current = true;
    };

    const resume = () => {
      pausedRef.current = false;
      lastTimeRef.current = 0;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        pause();
      } else {
        resume();
      }
    };

    track.addEventListener("mouseenter", pause);
    track.addEventListener("mouseleave", resume);
    track.addEventListener("focusin", pause);
    track.addEventListener("focusout", resume);
    document.addEventListener("visibilitychange", handleVisibility);

    animationRef.current =
      window.requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }

      track.removeEventListener("mouseenter", pause);
      track.removeEventListener("mouseleave", resume);
      track.removeEventListener("focusin", pause);
      track.removeEventListener("focusout", resume);
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [products.length]);

  const handleMagneticMove = (
    event: PointerEvent<HTMLAnchorElement>
  ) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const moveX = (x - rect.width / 2) * 0.025;
    const moveY = (y - rect.height / 2) * 0.025;

    card.style.transform =
      `translate3d(${moveX}px, ${moveY}px, 0) scale(1.025)`;
  };

  const resetMagneticMove = (
    event: PointerEvent<HTMLAnchorElement>
  ) => {
    event.currentTarget.style.transform = "";
  };

  if (products.length === 0) {
    return (
      <p className="empty-products">
        Products will appear here soon.
      </p>
    );
  }

  const repeatedProducts = [...products, ...products];

  return (
    <div className="trending-slider-viewport">
      <div
        className="trending-row"
        ref={trackRef}
        aria-label="Trending products"
      >
        {repeatedProducts.map((product, index) => {
          const discount =
            product.oldPrice && product.oldPrice > product.price
              ? Math.round(
                  ((product.oldPrice - product.price) /
                    product.oldPrice) *
                    100
                )
              : 0;

          return (
            <Link
              to={`/products/${product.id}`}
              className="trending-card"
              key={`${product.id}-${index}`}
              tabIndex={index >= products.length ? -1 : 0}
              aria-hidden={index >= products.length}
              onPointerMove={handleMagneticMove}
              onPointerLeave={resetMagneticMove}
            >
              <div className="trending-image-wrap">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                />

                {product.isNew && (
                  <span className="trending-new">NEW</span>
                )}

                {discount > 0 && (
                  <span className="trending-discount">
                    -{discount}%
                  </span>
                )}
              </div>

              <h3>{product.name}</h3>

              <div className="trending-price">
                <strong>
                  ₹{product.price.toLocaleString("en-IN")}
                </strong>

                {product.oldPrice && (
                  <span className="old-price">
                    ₹{product.oldPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </div>

              <span className="trending-rating">
                <Star size={14} fill="currentColor" />
                {product.rating}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
