import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Clock3,
  Star,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import TrendingCarousel from "../../../components/TrendingCarousel";
import { products } from "../../../data/products";
import ProductCard from "../../../components/ProductCard";
import useCountdown from "../../../hooks/useCountdown";
import { dealsOfTheDay } from "../../../data/deals";
import { customerTestimonials } from "../../../data/testimonials";
import "../../../styles/home-additions.css";

interface HeroSlide {
  image: string;
  tag: string;
  title: string;
  highlight: string;
  description: string;
  buttonText: string;
}

const slides: HeroSlide[] = [
  {
    image: "/images/hero-home-lifestyle.jpg",
    tag: "WELCOME TO ALOHOMORA",
    title: "Discover Things",
    highlight: "You'll Love.",
    description:
      "Explore a thoughtfully selected collection of products across your favourite categories. Find something special for every part of your life.",
    buttonText: "Explore Collection",
  },
  {
    image: "/images/hero-sustainable-shopping.jpg",
    tag: "SHOP SMARTER, LIVE BETTER",
    title: "A Better Way",
    highlight: "To Shop.",
    description:
      "Discover products from different sellers, explore new collections, and enjoy a simple and convenient shopping experience.",
    buttonText: "Shop Now",
  },
  {
    image: "/images/hero-home-decor.jpg",
    tag: "SOMETHING FOR EVERYONE",
    title: "Make Every",
    highlight: "Moment Special.",
    description:
      "From everyday essentials to little things that make you smile, discover products that make life more beautiful.",
    buttonText: "Discover More",
  },
];

const categories = [
  {
    name: "Electronics",
    icon: "💻",
    description: "Tech and gadgets",
  },
  {
    name: "Fashion",
    icon: "👕",
    description: "Style your way",
  },
  {
    name: "Home & Living",
    icon: "🏡",
    description: "Make it feel like home",
  },
  {
    name: "Beauty",
    icon: "✨",
    description: "Beauty essentials",
  },
  {
    name: "Sports",
    icon: "⚽",
    description: "Move and perform",
  },
  {
    name: "Books",
    icon: "📚",
    description: "Stories and knowledge",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const [activeSlide, setActiveSlide] = useState(0);

  const countdown = useCountdown();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  // Newsletter submission
  const handleNewsletterSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setNewsletterError("");
    setNewsletterMessage("");

    const email = newsletterEmail.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }

    setNewsletterSubmitting(true);

    try {
      // TODO: Replace this simulated request with the real newsletter API.
      await new Promise((resolve) => window.setTimeout(resolve, 700));

      setNewsletterMessage(
        "You're subscribed! Your 10% welcome offer is on its way."
      );

      setNewsletterEmail("");
    } catch {
      setNewsletterError(
        "We couldn't subscribe you right now. Please try again."
      );
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  // Automatically change the hero slide every 5 seconds.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  const trending = products.slice(0, 5);

  return (
    <div className="page-home">
      <Navbar />

      <main className="home-content">
        {/* HERO SECTION */}
        <section className="home-hero">
          <div className="home-hero-main">
            <div className="home-hero-slides">
              <div
                className="home-hero-track"
                style={{
                  transform: `translateX(-${activeSlide * 100}%)`,
                }}
              >
                {slides.map((slide) => (
                  <div className="home-hero-slide" key={slide.image}>
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="home-hero-slide-image"
                    />

                    <div className="home-hero-image-overlay" />

                    <div className="hero-copy">
                      <span className="hero-tag">{slide.tag}</span>

                      <h1>
                        {slide.title}
                        <br />
                        <span>{slide.highlight}</span>
                      </h1>

                      <p>{slide.description}</p>

                      <button
                        type="button"
                        className="hero-button"
                        onClick={() => navigate("/products")}
                      >
                        {slide.buttonText}
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="hero-arrow hero-arrow-left"
              onClick={previousSlide}
              aria-label="Previous slide"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              className="hero-arrow hero-arrow-right"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              <ChevronRight size={22} />
            </button>

            <div className="hero-dots">
              {slides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.image}
                  className={`hero-dot ${
                    activeSlide === index ? "active" : ""
                  }`}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                />
              ))}
            </div>
          </div>

          {/* BENEFITS */}
          <aside className="hero-benefits">
            <div className="benefit">
              <div className="benefit-icon">
                <Truck size={22} />
              </div>
              <div>
                <strong>Free Delivery</strong>
                <small>On eligible orders</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>Secure Shopping</strong>
                <small>Safe and secure payments</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon">
                <RefreshCw size={22} />
              </div>
              <div>
                <strong>Easy Returns</strong>
                <small>Hassle-free returns</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon">
                <Headphones size={22} />
              </div>
              <div>
                <strong>Customer Support</strong>
                <small>We're here to help</small>
              </div>
            </div>
          </aside>
        </section>

        {/* SHOP BY CATEGORY */}
        <section className="category-section">
          <div className="store-section-heading">
            <div>
              <span className="section-eyebrow">
                EXPLORE OUR COLLECTION
              </span>

              <h2>Shop by Category</h2>

              <p>Find exactly what you're looking for.</p>
            </div>

            <Link to="/products" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="category-strip">
            {categories.map((category) => (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-tile"
                key={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>

                <span className="category-arrow">
                  <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* DEALS OF THE DAY */}
        <section
          className="deals-section"
          aria-labelledby="deals-heading"
        >
          <div className="store-section-heading deals-heading">
            <div>
              <span className="section-eyebrow">
                TODAY'S SPECIAL OFFERS
              </span>

              <h2 id="deals-heading">Deals of the Day</h2>

              <p>Lovely finds at prices worth grabbing.</p>
            </div>

            <div
              className="deals-countdown"
              aria-label={`Deals end in ${String(countdown.hours).padStart(
                2,
                "0"
              )} hours ${String(countdown.minutes).padStart(
                2,
                "0"
              )} minutes ${String(countdown.seconds).padStart(
                2,
                "0"
              )} seconds`}
            >
              <Clock3 size={17} aria-hidden="true" />
              <span>Ends in</span>

              <strong>
                {String(countdown.hours).padStart(2, "0")}:
                {String(countdown.minutes).padStart(2, "0")}:
                {String(countdown.seconds).padStart(2, "0")}
              </strong>
            </div>

            <Link to="/deals" className="view-all-link">
              View All Deals <ArrowRight size={16} />
            </Link>
          </div>

          <div className="deals-grid">
            {dealsOfTheDay.slice(0, 5).map((deal) => {
              const total = deal.sold + deal.remaining;

              const soldPercent =
                total > 0 ? (deal.sold / total) * 100 : 0;

              return (
                <div className="deal-card-wrap" key={deal.product.id}>
                  <ProductCard
                    product={deal.product}
                    buttonLabel="Add to cart"
                  />

                  <div
                    className="deal-stock"
                    aria-label={`${deal.sold} sold, ${deal.remaining} left`}
                  >
                    <div className="deal-stock-copy">
                      <span>{deal.sold} sold</span>
                      <strong>Only {deal.remaining} left</strong>
                    </div>

                    <div
                      className="deal-stock-track"
                      role="progressbar"
                      aria-label="Items sold"
                      aria-valuemin={0}
                      aria-valuemax={total}
                      aria-valuenow={deal.sold}
                    >
                      <span style={{ width: `${soldPercent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TRENDING THIS WEEK */}
        <section className="trending-section">
          <div className="store-section-heading">
            <div>
              <span className="section-eyebrow">
                POPULAR RIGHT NOW
              </span>

              <h2>Trending This Week</h2>

              <p>Discover products everyone's talking about.</p>
            </div>

            <Link to="/products" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <TrendingCarousel products={trending} />
        </section>

        {/* CUSTOMER TESTIMONIALS */}
        <section
          className="testimonials-section"
          aria-labelledby="testimonials-heading"
        >
          <div className="store-section-heading">
            <div>
              <span className="section-eyebrow">
                KIND WORDS FROM OUR COMMUNITY
              </span>

              <h2 id="testimonials-heading">
                What Our Customers Say
              </h2>

              <p>
                Real love for thoughtful finds and easy shopping.
              </p>
            </div>
          </div>

          <div className="testimonials-grid">
            {customerTestimonials.map((testimonial) => {
              const initials = testimonial.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <article
                  className="testimonial-card"
                  key={testimonial.id}
                >
                  <div
                    className="testimonial-stars"
                    aria-label={`${testimonial.rating} out of 5 stars`}
                  >
                    {Array.from({
                      length: testimonial.rating,
                    }).map((_, index) => (
                      <Star
                        key={index}
                        size={15}
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  <p className="testimonial-quote">
                    “{testimonial.quote}”
                  </p>

                  <div className="testimonial-person">
                    <span
                      className="testimonial-avatar"
                      aria-hidden="true"
                    >
                      {initials}
                    </span>

                    <span>
                      <strong>{testimonial.name}</strong>
                      <small>{testimonial.city}</small>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* NEWSLETTER */}
        <section
          className="newsletter-banner"
          aria-labelledby="newsletter-heading"
        >
          <div className="newsletter-copy">
            <span className="section-eyebrow">
              A LITTLE SOMETHING FOR YOU
            </span>

            <h2 id="newsletter-heading">
              Get 10% off your first order
            </h2>

            <p>
              Sign up for thoughtful finds, new arrivals and special offers.
            </p>
          </div>

          <form
            className="newsletter-form"
            onSubmit={handleNewsletterSubmit}
            noValidate
          >
            <label
              className="visually-hidden"
              htmlFor="newsletter-email"
            >
              Email address
            </label>

            <div className="newsletter-input-row">
              <input
                id="newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(event) => {
                  setNewsletterEmail(event.target.value);
                  setNewsletterError("");
                  setNewsletterMessage("");
                }}
                placeholder="Enter your email address"
                autoComplete="email"
                aria-describedby="newsletter-feedback"
                aria-invalid={Boolean(newsletterError)}
                required
              />

              <button
                type="submit"
                disabled={newsletterSubmitting}
              >
                {newsletterSubmitting
                  ? "Subscribing..."
                  : "Subscribe"}
              </button>
            </div>

            <p
              id="newsletter-feedback"
              className={
                newsletterError
                  ? "newsletter-error"
                  : "newsletter-success"
              }
              aria-live="polite"
              role="status"
            >
              {newsletterError || newsletterMessage}
            </p>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}