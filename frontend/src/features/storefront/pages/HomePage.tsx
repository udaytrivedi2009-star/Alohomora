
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
  Heart,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import TrendingCarousel from "../../../components/TrendingCarousel";
import { products } from "../../../data/products";
import { dealsOfTheDay } from "../../../data/deals";
import { customerTestimonials } from "../../../data/testimonials";
import useCountdown from "../../../hooks/useCountdown";
import { useShop } from "../../../store/ShopContext";

import "../../../styles/home-additions.css";
import "../../../styles/hero-about-fixes.css";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2000&q=90",
    tag: "FASHION THAT FEELS LIKE YOU",
    title: "Your Style.",
    highlight: "Your Story.",
    description:
      "Discover clothing, bags and accessories that make every day a little more stylish.",
    buttonText: "Explore Fashion",
  },
  {
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=2000&q=90",
    tag: "TECH THAT MAKES LIFE BETTER",
    title: "Upgrade Your",
    highlight: "Everyday.",
    description:
      "Explore smart gadgets, electronics and everyday essentials made for modern living.",
    buttonText: "Explore Electronics",
  },
  {
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=90",
    tag: "A HOME YOU'LL LOVE",
    title: "Little Details.",
    highlight: "Big Difference.",
    description:
      "Find beautiful home decor, furniture and lifestyle products to make your space yours.",
    buttonText: "Explore Home",
  },
];

const categories = [
  {
    name: "Electronics",
    subtitle: "TECH & GADGETS",
    background:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=90",
  },
  {
    name: "Fashion",
    subtitle: "STYLE YOUR WAY",
    background:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=90",
  },
  {
    name: "Home & Living",
    subtitle: "MAKE IT FEEL LIKE HOME",
    background:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=90",
  },
  {
    name: "Beauty",
    subtitle: "BEAUTY ESSENTIALS",
    background:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=700&q=90",
  },
  {
    name: "Sports",
    subtitle: "MOVE & PERFORM",
    background:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=90",
  },
  {
    name: "Books",
    subtitle: "STORIES & KNOWLEDGE",
    background:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=85",
    product:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=90",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { addToCart, addToWishlist, removeFromWishlist, isWishlisted } = useShop();

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeReview, setActiveReview] = useState(0);
  const [addedDealIds, setAddedDealIds] = useState<number[]>([]);

  const countdown = useCountdown();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (customerTestimonials.length < 2) return;

    const interval = window.setInterval(() => {
      setActiveReview((current) => (current + 1) % customerTestimonials.length);
    }, 3200);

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

  const nextReview = () => {
    setActiveReview((current) => (current + 1) % customerTestimonials.length);
  };

  const previousReview = () => {
    setActiveReview(
      (current) =>
        (current - 1 + customerTestimonials.length) %
        customerTestimonials.length
    );
  };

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
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setNewsletterMessage(
        "You're subscribed! Your 10% welcome offer is on its way."
      );
      setNewsletterEmail("");
    } catch {
      setNewsletterError("Something went wrong. Please try again.");
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const trending = products.slice(0, 5);

  const getReviewPosition = (index: number) => {
    const total = customerTestimonials.length;
    const difference = (index - activeReview + total) % total;

    if (difference === 0) return "review-center";
    if (difference === 1 || difference === -(total - 1)) return "review-right";
    if (difference === total - 1 || difference === -1) return "review-left";

    return "review-hidden";
  };

  const visibleCategories = categories;

  return (
    <div className="page-home">
      <style>{`
        /* Keep the six category cards visible together. */
        .page-home .lookbook-heading { align-items: flex-end; }
        .page-home .lookbook-heading > div:first-child { min-width: 0; }
        .page-home .lookbook-copy h3 { font-size: clamp(16px, 1.35vw, 20px); }
        .page-home .lookbook-copy small { font-size: 9px; letter-spacing: 1.25px; }

        /* Override older global deals styles that were hiding the timer and tray. */
        .page-home .deals-section {
          display: block !important;
          width: min(1320px, calc(100% - 48px)) !important;
          max-width: 1320px !important;
          margin: 58px auto !important;
          padding: 36px !important;
          background: #F4ECE1 !important;
          border: 1px solid #DFD3C0 !important;
          border-radius: 32px !important;
          box-shadow: 0 12px 32px rgba(38,48,36,.05) !important;
          overflow: visible !important;
          box-sizing: border-box !important;
        }
        .page-home .deals-section .deals-heading {
          display: flex !important;
          align-items: flex-end !important;
          justify-content: space-between !important;
          gap: 20px !important;
          margin: 0 0 26px !important;
          padding: 0 !important;
        }
        .page-home .deals-section .deals-heading-actions {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-end !important;
          flex-wrap: wrap !important;
          gap: 18px !important;
        }
        .page-home .deals-section .deals-countdown {
          display: inline-flex !important;
          align-items: center !important;
          gap: 8px !important;
          padding: 10px 14px !important;
          border: 1px solid #DFD3C0 !important;
          border-radius: 999px !important;
          background: #FAF6F0 !important;
          color: #263024 !important;
          white-space: nowrap !important;
          font-size: 13px !important;
        }
        .page-home .deals-section .deals-countdown-label { color: #263024 !important; }
        .page-home .deals-section .deals-countdown-digits { display: inline-flex !important; gap: 5px !important; }
        .page-home .deals-section .deals-countdown-digits strong {
          display: grid !important;
          min-width: 38px !important;
          height: 40px !important;
          padding: 0 8px !important;
          place-items: center !important;
          border: 0 !important;
          border-radius: 9px !important;
          background: #263024 !important;
          color: #FAF6F0 !important;
          font-size: 15px !important;
          font-weight: 800 !important;
          line-height: 1 !important;
          font-variant-numeric: tabular-nums !important;
          opacity: 1 !important;
        }
        .page-home .deals-section .deals-countdown-digits i { color: #263024 !important; font-style: normal !important; font-weight: 900 !important; }
        .page-home .deals-section .bento-deals-grid {
          display: grid !important;
          grid-template-columns: 1.25fr 1.15fr .85fr !important;
          grid-template-rows: repeat(2, 240px) !important;
          gap: 18px !important;
          width: 100% !important;
          padding: 0 !important;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }

        /* Editorial category lookbook */
        .page-home .lookbook-section {
          width: 100%;
          margin: 48px 0;
          padding: 42px clamp(18px, 4vw, 58px);
          box-sizing: border-box;
          background: transparent;
          border: 0;
          border-radius: 0;
          box-shadow: none;
        }

        .page-home .lookbook-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin: 0 0 25px;
        }

        .page-home .lookbook-heading h2 {
          margin: 5px 0 8px;
          color: #294638;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 3.2vw, 42px);
          line-height: 1.12;
        }

        .page-home .lookbook-heading p {
          margin: 0;
          color: #766F63;
          font-size: 14px;
        }

        .page-home .lookbook-controls {
          display: flex;
          gap: 10px;
          flex-shrink: 0;
        }

        .page-home .lookbook-arrow {
          display: grid;
          width: 43px;
          height: 43px;
          place-items: center;
          border: 1px solid rgba(65, 82, 66, .22);
          border-radius: 50%;
          background: rgba(255,255,255,.72);
          color: #294638;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, transform .2s ease;
        }

        .page-home .lookbook-arrow:hover {
          transform: translateY(-2px);
          background: #294638;
          color: #fff;
        }

        .page-home .lookbook-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
          max-width: 1360px;
          margin: 0 auto;
        }

        .page-home .lookbook-card {
          position: relative;
          display: block;
          min-width: 0;
          aspect-ratio: 3 / 4;
          overflow: hidden;
          isolation: isolate;
          border-radius: 20px;
          background: #D8C8B4;
          box-shadow: 0 12px 28px rgba(58, 47, 34, .10);
          text-decoration: none;
          transform: translateY(0);
          transition: transform .45s cubic-bezier(.2,.75,.25,1), box-shadow .45s ease;
        }

        .page-home .lookbook-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 22px 42px rgba(58, 47, 34, .18);
        }

        .page-home .lookbook-background {
          position: absolute;
          inset: 0;
          z-index: -3;
          background-size: cover;
          background-position: center;
          transform: scale(1);
          transition: transform .8s cubic-bezier(.2,.7,.2,1);
        }

        .page-home .lookbook-card:hover .lookbook-background {
          transform: scale(1.06);
        }

        .page-home .lookbook-shade {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            to top,
            rgba(20,16,14,.88) 0%,
            rgba(20,16,14,.42) 38%,
            rgba(20,16,14,.04) 78%,
            transparent 100%
          );
        }

        .page-home .lookbook-product {
          position: absolute;
          z-index: 0;
          top: 12%;
          left: 10%;
          width: 80%;
          height: 61%;
          object-fit: contain;
          filter: drop-shadow(0 18px 18px rgba(0,0,0,.25));
          transform: translateY(0) scale(1);
          transition: transform .65s cubic-bezier(.2,.7,.2,1);
        }

        .page-home .lookbook-card:hover .lookbook-product {
          transform: translateY(-7px) scale(1.07);
        }

        .page-home .lookbook-copy {
          position: absolute;
          z-index: 2;
          right: 20px;
          bottom: 22px;
          left: 20px;
          color: #fff;
        }

        .page-home .lookbook-copy h3 {
          margin: 0 0 7px;
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(20px, 2vw, 25px);
          font-weight: 700;
          line-height: 1.12;
        }

        .page-home .lookbook-copy small {
          display: block;
          color: rgba(255,255,255,.78);
          font-family: Arial, sans-serif;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .page-home .lookbook-explore {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 13px;
          padding: 8px 13px;
          border: 1px solid rgba(255,255,255,.45);
          border-radius: 999px;
          background: rgba(255,255,255,.94);
          color: #294638;
          font-size: 11px;
          font-weight: 800;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity .3s ease, transform .3s ease;
        }

        .page-home .lookbook-card:hover .lookbook-explore,
        .page-home .lookbook-card:focus-visible .lookbook-explore {
          opacity: 1;
          transform: translateY(0);
        }

        @media (max-width: 1050px) {
          .page-home .lookbook-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 14px;
          }
          .page-home .lookbook-card {
            aspect-ratio: 3 / 4;
          }
        }

        @media (max-width: 560px) {
          .page-home .lookbook-section {
            padding: 30px 16px;
            margin: 28px 0;
          }
          .page-home .lookbook-heading {
            align-items: flex-start;
          }
          .page-home .lookbook-heading h2 {
            font-size: 29px;
          }
          .page-home .lookbook-heading p {
            font-size: 12px;
          }
          .page-home .lookbook-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .page-home .lookbook-card {
            border-radius: 15px;
            aspect-ratio: 3 / 4;
          }
          .page-home .lookbook-copy {
            right: 12px;
            bottom: 14px;
            left: 12px;
          }
          .page-home .lookbook-copy h3 {
            font-size: 17px;
          }
          .page-home .lookbook-copy small {
            font-size: 8px;
            letter-spacing: 1px;
          }
          .page-home .lookbook-explore {
            opacity: 1;
            transform: none;
            margin-top: 9px;
            padding: 7px 10px;
            font-size: 9px;
          }
          .page-home .lookbook-arrow {
            width: 36px;
            height: 36px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .page-home .lookbook-card,
          .page-home .lookbook-background,
          .page-home .lookbook-product,
          .page-home .lookbook-explore {
            transition: none !important;
          }
        }

        /* DEALS OF THE DAY — EDITORIAL BENTO TRAY */
        .page-home .deals-section {
          width: min(1320px, calc(100% - 48px));
          margin: 58px auto;
          padding: 36px;
          box-sizing: border-box;
          background: #F4ECE1;
          border: 1px solid #DFD3C0;
          border-radius: 32px;
          box-shadow: 0 12px 32px rgba(38, 48, 36, 0.05);
        }

        .page-home .deals-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          margin: 0 0 26px;
        }

        .page-home .deals-heading > div:first-child h2 {
          margin: 5px 0 8px;
          color: #244235;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 3vw, 42px);
          line-height: 1.08;
          font-weight: 600;
        }

        .page-home .deals-heading > div:first-child p {
          margin: 0;
          color: #756C5F;
          font-size: 14px;
        }

        .page-home .deals-heading-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 18px;
        }

        .page-home .deals-countdown {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #5F6658;
          font-size: 12px;
          white-space: nowrap;
        }

        .page-home .deals-countdown > svg {
          display: none;
        }

        .page-home .deals-countdown-label {
          font-weight: 600;
        }

        .page-home .deals-countdown-digits {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .page-home .deals-countdown-digits strong {
          display: grid;
          min-width: 36px;
          height: 38px;
          padding: 0 7px;
          place-items: center;
          border-radius: 9px;
          background: #263024;
          color: #FAF6F0;
          font-size: 14px;
          font-variant-numeric: tabular-nums;
          letter-spacing: .5px;
        }

        .page-home .deals-countdown-digits i {
          color: #263024;
          font-style: normal;
          font-weight: 800;
        }

        .page-home .deals-heading .view-all-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #244235;
          font-size: 13px;
          font-weight: 800;
          white-space: nowrap;
          text-decoration: none;
        }

        .page-home .deals-heading .view-all-link:hover {
          color: #A45F43;
        }

        .page-home .bento-deals-grid {
          display: grid;
          grid-template-columns: 1.25fr 1.15fr .85fr;
          grid-template-rows: repeat(2, 240px);
          gap: 18px;
          width: 100%;
          min-width: 0;
        }

        .page-home .bento-deal {
          position: relative;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
          border-radius: 20px;
          transition: transform .32s cubic-bezier(.2,.75,.25,1), box-shadow .32s ease, border-color .32s ease;
          box-shadow: 0 5px 15px rgba(38, 48, 36, .06);
        }

        .page-home .bento-deal:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px rgba(38, 48, 36, .13);
        }

        .page-home .bento-deal:focus-within {
          outline: 3px solid rgba(36, 66, 53, .35);
          outline-offset: 3px;
        }

        .page-home .bento-hero {
          grid-column: 1;
          grid-row: 1 / 3;
          display: flex;
          flex-direction: column;
          background: #244235;
          color: #FAF6F0;
          border-radius: 24px;
        }

        .page-home .bento-hero-visual {
          position: relative;
          flex: 0 0 58%;
          min-height: 0;
          overflow: hidden;
          background: #EFE7DA;
        }

        .page-home .bento-hero-visual img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          mix-blend-mode: multiply;
          transition: transform .55s cubic-bezier(.2,.7,.2,1);
        }

        .page-home .bento-deal:hover .bento-hero-visual img,
        .page-home .bento-deal:hover .bento-product-frame img {
          transform: scale(1.04);
        }

        .page-home .bento-discount {
          position: absolute;
          z-index: 2;
          top: 14px;
          left: 14px;
          padding: 8px 12px;
          border-radius: 999px;
          background: #FAF6F0;
          color: #244235;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: .4px;
        }

        .page-home .bento-wishlist {
          position: absolute;
          z-index: 3;
          top: 12px;
          right: 12px;
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid rgba(36,66,53,.12);
          border-radius: 50%;
          background: rgba(250,246,240,.94);
          color: #244235;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease, color .2s ease;
        }

        .page-home .bento-wishlist:hover {
          transform: scale(1.08);
        }

        .page-home .bento-wishlist.is-saved {
          background: #244235;
          color: #FAF6F0;
        }

        .page-home .bento-hero-copy {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: space-between;
          gap: 9px;
          min-height: 0;
          padding: 17px 19px 18px;
        }

        .page-home .bento-category {
          color: #D8CBB8;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.8px;
          text-transform: uppercase;
        }

        .page-home .bento-hero-title {
          display: block;
          margin: 4px 0 5px;
          color: #FAF6F0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(19px, 1.7vw, 25px);
          line-height: 1.12;
          text-decoration: none;
        }

        .page-home .bento-rating {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #E9C77B;
          font-size: 11px;
          font-weight: 700;
        }

        .page-home .bento-rating svg {
          fill: currentColor;
        }

        .page-home .bento-price-row {
          display: flex;
          align-items: baseline;
          gap: 9px;
          flex-wrap: wrap;
        }

        .page-home .bento-price-row strong {
          color: inherit;
          font-size: 20px;
          font-weight: 900;
        }

        .page-home .bento-price-row del {
          color: #C8C1B4;
          font-size: 12px;
        }

        .page-home .bento-stock {
          margin-top: 3px;
        }

        .page-home .bento-stock-copy {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
          color: rgba(250,246,240,.78);
          font-size: 10px;
        }

        .page-home .bento-stock-track {
          height: 4px;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(250,246,240,.22);
        }

        .page-home .bento-stock-track span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: #E5C99B;
        }

        .page-home .bento-add-button {
          display: inline-flex;
          width: 100%;
          min-height: 36px;
          align-items: center;
          justify-content: center;
          padding: 8px 13px;
          border: 1px solid #244235;
          border-radius: 999px;
          background: #244235;
          color: #FAF6F0;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, transform .2s ease, border-color .2s ease;
        }

        .page-home .bento-add-button:hover:not(:disabled) {
          transform: translateY(-1px);
          background: #315744;
        }

        .page-home .bento-add-button.is-added {
          border-color: #244235;
          background: transparent;
          color: #244235;
        }

        .page-home .bento-add-button:disabled {
          cursor: not-allowed;
          opacity: .55;
        }

        .page-home .bento-hero .bento-add-button {
          border-color: #FAF6F0;
          background: #FAF6F0;
          color: #244235;
        }

        .page-home .bento-hero .bento-add-button.is-added {
          background: transparent;
          color: #FAF6F0;
        }

        .page-home .bento-horizontal {
          display: flex;
          grid-column: 2;
          align-items: stretch;
          background: #FAF6F0;
          border: 1px solid #E5DEC9;
          color: #263024;
        }

        .page-home .bento-horizontal:nth-child(2) { grid-row: 1; }
        .page-home .bento-horizontal:nth-child(3) { grid-row: 2; }

        .page-home .bento-product-frame {
          position: relative;
          flex: 0 0 42%;
          min-width: 0;
          height: 100%;
          overflow: hidden;
          background: #ECE5D8;
        }

        .page-home .bento-product-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          mix-blend-mode: multiply;
          transition: transform .55s cubic-bezier(.2,.7,.2,1);
        }

        .page-home .bento-product-frame .bento-discount {
          top: 10px;
          left: 10px;
          padding: 6px 9px;
          font-size: 9px;
        }

        .page-home .bento-horizontal-copy {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
          padding: 15px 15px 14px;
          gap: 7px;
        }

        .page-home .bento-horizontal-title {
          display: -webkit-box;
          overflow: hidden;
          min-height: 40px;
          margin: 0;
          color: #263024;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 17px;
          line-height: 1.18;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .page-home .bento-horizontal .bento-price-row strong {
          color: #244235;
          font-size: 18px;
        }

        .page-home .bento-horizontal .bento-stock-copy {
          color: #777064;
          font-size: 9px;
        }

        .page-home .bento-horizontal .bento-stock-track {
          background: #E5DEC9;
        }

        .page-home .bento-horizontal .bento-stock-track span {
          background: #789078;
        }

        .page-home .bento-horizontal .bento-add-button {
          min-height: 32px;
          padding: 6px 10px;
          font-size: 10px;
        }

        .page-home .bento-accent {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 15px;
          color: #263024;
        }

        .page-home .bento-accent:nth-child(4) {
          grid-column: 3;
          grid-row: 1;
          background: #DEC7AE;
        }

        .page-home .bento-accent:nth-child(5) {
          grid-column: 3;
          grid-row: 2;
          background: #DCE2D8;
        }

        .page-home .bento-accent-watermark {
          position: absolute;
          top: 3px;
          right: 9px;
          color: rgba(38,48,36,.12);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(48px, 5vw, 72px);
          font-weight: 800;
          line-height: 1;
          pointer-events: none;
        }

        .page-home .bento-accent-top {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
        }

        .page-home .bento-accent-top .bento-discount {
          position: static;
          padding: 6px 9px;
          background: rgba(250,246,240,.85);
          font-size: 9px;
        }

        .page-home .bento-accent-top .bento-rating {
          color: #5A624E;
          font-size: 10px;
        }

        .page-home .bento-accent-image {
          position: absolute;
          inset: 28px 10px 48px;
          display: grid;
          place-items: center;
          overflow: hidden;
        }

        .page-home .bento-accent-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          mix-blend-mode: multiply;
          filter: drop-shadow(0 12px 12px rgba(38,48,36,.12));
          transition: transform .55s cubic-bezier(.2,.7,.2,1);
        }

        .page-home .bento-deal:hover .bento-accent-image img {
          transform: scale(1.04);
        }

        .page-home .bento-accent-bottom {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 8px;
          margin-top: auto;
        }

        .page-home .bento-accent-title {
          display: -webkit-box;
          overflow: hidden;
          max-width: 190px;
          margin: 0 0 4px;
          color: #263024;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 15px;
          line-height: 1.12;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .page-home .bento-accent-price {
          color: #244235;
          font-size: 17px;
          font-weight: 900;
        }

        .page-home .bento-accent-quick {
          display: grid;
          flex: 0 0 36px;
          width: 36px;
          height: 36px;
          place-items: center;
          border: 1px solid #244235;
          border-radius: 50%;
          background: #244235;
          color: #FAF6F0;
          font-size: 22px;
          line-height: 1;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease, color .2s ease;
        }

        .page-home .bento-accent-quick:hover {
          transform: scale(1.08);
        }

        .page-home .bento-accent-quick.is-added {
          background: transparent;
          color: #244235;
        }

        .page-home .bento-deal button:focus-visible,
        .page-home .bento-deal a:focus-visible {
          outline: 3px solid #B46D4D;
          outline-offset: 3px;
        }

        @media (max-width: 1023px) {
          .page-home .deals-section {
            width: calc(100% - 32px);
            padding: 26px;
          }

          .page-home .bento-deals-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            grid-template-rows: auto;
            grid-auto-rows: minmax(220px, auto);
          }

          .page-home .bento-hero {
            grid-column: 1 / -1;
            grid-row: auto;
            min-height: 440px;
          }

          .page-home .bento-horizontal,
          .page-home .bento-horizontal:nth-child(2),
          .page-home .bento-horizontal:nth-child(3),
          .page-home .bento-accent:nth-child(4),
          .page-home .bento-accent:nth-child(5) {
            grid-column: auto;
            grid-row: auto;
            min-height: 220px;
          }
        }

        @media (max-width: 620px) {
          .page-home .lookbook-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
          .page-home .deals-section {
            width: calc(100% - 24px);
            margin: 34px auto;
            padding: 19px 14px;
            border-radius: 22px;
          }

          .page-home .deals-heading {
            align-items: flex-start !important;
            flex-direction: column !important;
            gap: 15px !important;
          }

          .page-home .deals-heading-actions {
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }

          .page-home .deals-countdown {
            gap: 5px;
            font-size: 10px;
          }

          .page-home .deals-countdown-digits strong {
            min-width: 30px;
            height: 33px;
            font-size: 12px;
          }

          .page-home .deals-heading .view-all-link {
            font-size: 11px;
          }

          .page-home .bento-deals-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 13px;
          }

          .page-home .bento-hero {
            grid-column: auto;
            min-height: 480px;
          }

          .page-home .bento-horizontal,
          .page-home .bento-horizontal:nth-child(2),
          .page-home .bento-horizontal:nth-child(3),
          .page-home .bento-accent:nth-child(4),
          .page-home .bento-accent:nth-child(5) {
            grid-column: auto;
            grid-row: auto;
            min-height: 220px;
          }

          .page-home .bento-horizontal-title {
            font-size: 16px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .page-home .bento-deal,
          .page-home .bento-deal img,
          .page-home .bento-add-button,
          .page-home .bento-accent-quick {
            transition: none !important;
          }
        }

      `}</style>

      <Navbar />

      <main className="home-content">
        {/* HERO */}
        <section className="home-hero">
          <div className="home-hero-main">
            <div className="home-hero-slides">
              <div
                className="home-hero-track"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {slides.map((slide) => (
                  <div className="home-hero-slide" key={slide.image}>
                    <img
                      src={slide.image}
                      alt={slide.tag}
                      className="home-hero-slide-image"
                    />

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
                  className={`hero-dot ${activeSlide === index ? "active" : ""}`}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          <aside className="hero-benefits">
            <div className="benefit">
              <div className="benefit-icon"><Truck size={25} /></div>
              <div>
                <strong>FREE DELIVERY</strong>
                <small>On eligible orders</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon"><ShieldCheck size={25} /></div>
              <div>
                <strong>SECURE SHOPPING</strong>
                <small>Safe and secure payments</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon"><RefreshCw size={25} /></div>
              <div>
                <strong>EASY RETURNS</strong>
                <small>Hassle-free returns</small>
              </div>
            </div>

            <div className="benefit">
              <div className="benefit-icon"><Headphones size={25} /></div>
              <div>
                <strong>CUSTOMER SUPPORT</strong>
                <small>We're here to help</small>
              </div>
            </div>
          </aside>
        </section>

        {/* EDITORIAL SHOP BY CATEGORY */}
        <section className="lookbook-section">
          <div className="lookbook-heading">
            <div>
              <span className="section-eyebrow">EXPLORE OUR COLLECTION</span>
              <h2>Shop by Category</h2>
              <p>Discover thoughtful finds for every part of your life.</p>
            </div>

          </div>

          <div className="lookbook-grid">
            {visibleCategories.map((category) => (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="lookbook-card"
                key={category.name}
              >
                <span
                  className="lookbook-background"
                  style={{ backgroundImage: `url("${category.background}")` }}
                />

                <span className="lookbook-shade" />

                <img
                  className="lookbook-product"
                  src={category.product}
                  alt=""
                  loading="lazy"
                />

                <span className="lookbook-copy">
                  <h3>{category.name}</h3>
                  <small>{category.subtitle}</small>
                  <span className="lookbook-explore">
                    Explore <ArrowRight size={13} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* DEALS OF THE DAY — EDITORIAL BENTO SHOWCASE */}
        <section className="deals-section">
          <div className="store-section-heading deals-heading">
            <div>
              <span className="section-eyebrow">TODAY'S SPECIAL OFFERS</span>
              <h2>Deals of the Day</h2>
              <p>Thoughtful finds, beautifully priced for a limited time.</p>
            </div>

            <div className="deals-heading-actions">
              <div className="deals-countdown" aria-label="Time remaining for today's deals">
                <Clock3 size={17} />
                <span className="deals-countdown-label">Ends in</span>
                <span className="deals-countdown-digits">
                  <strong>{String(countdown.hours).padStart(2, "0")}</strong>
                  <i>:</i>
                  <strong>{String(countdown.minutes).padStart(2, "0")}</strong>
                  <i>:</i>
                  <strong>{String(countdown.seconds).padStart(2, "0")}</strong>
                </span>
              </div>

              <Link to="/deals" className="view-all-link">
                View All Deals <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="bento-deals-grid">
            {dealsOfTheDay.slice(0, 5).map((deal, index) => {
              const product = deal.product;
              const total = deal.sold + deal.remaining;
              const soldPercent = total > 0 ? (deal.sold / total) * 100 : 0;
              const discount =
                product.oldPrice && product.oldPrice > product.price
                  ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
                  : 0;
              const added = addedDealIds.includes(product.id);
              const saved = isWishlisted(product.id);

              const stockDetails = (
                <div className="bento-stock">
                  <div className="bento-stock-copy">
                    <span>{deal.sold} sold</span>
                    <strong>Only {deal.remaining} left</strong>
                  </div>
                  <div className="bento-stock-track">
                    <span style={{ width: `${soldPercent}%` }} />
                  </div>
                </div>
              );

              const rating = (
                <span className="bento-rating">
                  <Star size={13} />
                  {product.rating.toFixed(1)}
                </span>
              );

              const price = (
                <div className="bento-price-row">
                  <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                  {product.oldPrice && (
                    <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
                  )}
                </div>
              );

              const cartButton = (
                <button
                  type="button"
                  className={`bento-add-button ${added ? "is-added" : ""}`}
                  onClick={() => {
                    addToCart(product);
                    setAddedDealIds((current) =>
                      current.includes(product.id) ? current : [...current, product.id]
                    );
                  }}
                  disabled={product.stock === 0}
                  aria-live="polite"
                >
                  {product.stock === 0
                    ? "Out of Stock"
                    : added
                      ? "Added ✓"
                      : "Add to Cart"}
                </button>
              );

              if (index === 0) {
                return (
                  <article className="bento-deal bento-hero" key={product.id}>
                    <div className="bento-hero-visual">
                      <img src={product.image} alt={product.name} loading="lazy" />
                      <span className="bento-discount">{discount || 25}% OFF</span>
                      <button
                        type="button"
                        className={`bento-wishlist ${saved ? "is-saved" : ""}`}
                        onClick={() =>
                          saved ? removeFromWishlist(product.id) : addToWishlist(product)
                        }
                        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                        title={saved ? "Remove from wishlist" : "Add to wishlist"}
                      >
                        <Heart size={18} fill={saved ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <div className="bento-hero-copy">
                      <div>
                        <span className="bento-category">{product.category}</span>
                        <Link to={`/products/${product.id}`} className="bento-hero-title">
                          {product.name}
                        </Link>
                        {rating}
                      </div>
                      <div>
                        {stockDetails}
                        {price}
                        {cartButton}
                      </div>
                    </div>
                  </article>
                );
              }

              if (index === 1 || index === 2) {
                return (
                  <article className="bento-deal bento-horizontal" key={product.id}>
                    <div className="bento-product-frame">
                      <img src={product.image} alt={product.name} loading="lazy" />
                      <span className="bento-discount">-{discount}%</span>
                    </div>
                    <div className="bento-horizontal-copy">
                      <span className="bento-category">{product.category}</span>
                      <Link to={`/products/${product.id}`} className="bento-horizontal-title">
                        {product.name}
                      </Link>
                      {rating}
                      {price}
                      {stockDetails}
                      {cartButton}
                    </div>
                  </article>
                );
              }

              return (
                <article className="bento-deal bento-accent" key={product.id}>
                  <span className="bento-accent-watermark">{discount || (index === 3 ? 23 : 17)}%</span>
                  <div className="bento-accent-top">
                    <span className="bento-discount">{discount}% OFF</span>
                    {rating}
                  </div>
                  <div className="bento-accent-image">
                    <img src={product.image} alt={product.name} loading="lazy" />
                  </div>
                  <div className="bento-accent-bottom">
                    <div>
                      <h3 className="bento-accent-title">{product.name}</h3>
                      <div className="bento-accent-price">
                        ₹{product.price.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`bento-accent-quick ${added ? "is-added" : ""}`}
                      onClick={() => {
                        addToCart(product);
                        setAddedDealIds((current) =>
                          current.includes(product.id) ? current : [...current, product.id]
                        );
                      }}
                      disabled={product.stock === 0}
                      aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
                    >
                      {product.stock === 0 ? "×" : added ? "✓" : "+"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* TRENDING */}
        <section className="trending-section">
          <div className="store-section-heading">
            <div>
              <span className="section-eyebrow">POPULAR RIGHT NOW</span>
              <h2>Trending This Week</h2>
              <p>Discover products everyone's talking about.</p>
            </div>

            <Link to="/products" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <TrendingCarousel products={trending} />
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="testimonials-section">
          <div className="store-section-heading review-heading">
            <div>
              <span className="section-eyebrow">KIND WORDS FROM OUR COMMUNITY</span>
              <h2>What Our Customers Say</h2>
              <p>Real love for thoughtful finds and easy shopping.</p>
            </div>
          </div>

          <div className="review-carousel">
            <button
              type="button"
              className="review-control review-previous"
              onClick={previousReview}
              aria-label="Previous review"
            >
              <ChevronLeft size={23} />
            </button>

            <div className="review-stage">
              {customerTestimonials.map((testimonial, index) => {
                const position = getReviewPosition(index);

                const initials = testimonial.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <article
                    key={testimonial.id}
                    className={`review-card ${position}`}
                    aria-hidden={position === "review-hidden"}
                  >
                    <div className="review-card-top">
                      <span className="review-quote-mark">“</span>

                      <div className="review-stars">
                        {Array.from({ length: testimonial.rating }).map(
                          (_, starIndex) => (
                            <Star
                              key={starIndex}
                              size={16}
                              fill="currentColor"
                            />
                          )
                        )}
                      </div>
                    </div>

                    <p className="review-quote">{testimonial.quote}</p>

                    <div className="review-person">
                      <span className="review-avatar">{initials}</span>

                      <span>
                        <strong>{testimonial.name}</strong>
                        <small>{testimonial.city}</small>
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              type="button"
              className="review-control review-next"
              onClick={nextReview}
              aria-label="Next review"
            >
              <ChevronRight size={23} />
            </button>
          </div>

          <div className="review-indicators">
            {customerTestimonials.map((testimonial, index) => (
              <button
                type="button"
                key={testimonial.id}
                className={index === activeReview ? "active" : ""}
                onClick={() => setActiveReview(index)}
                aria-label={`Show review ${index + 1}`}
              />
            ))}
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="newsletter-banner">
          <div className="newsletter-copy">
            <span className="section-eyebrow">A LITTLE SOMETHING FOR YOU</span>
            <h2>Get 10% off your first order</h2>
            <p>Sign up for thoughtful finds, new arrivals and special offers.</p>
          </div>

          <form
            className="newsletter-form"
            onSubmit={handleNewsletterSubmit}
            noValidate
          >
            <label className="visually-hidden" htmlFor="newsletter-email">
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
                required
              />

              <button type="submit" disabled={newsletterSubmitting}>
                {newsletterSubmitting ? "Subscribing..." : "Subscribe"}
              </button>
            </div>

            <p
              className={newsletterError ? "newsletter-error" : "newsletter-success"}
              aria-live="polite"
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
