
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ShoppingBag,
  Truck,
  CreditCard,
  RotateCcw,
  UserRound,
  MessageCircle,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

const faqs = [
  {
    category: "Orders",
    question: "How can I track my order?",
    answer:
      "Open My Orders from the navigation bar to view your order history and available order status information.",
  },
  {
    category: "Orders",
    question: "Can I cancel an order?",
    answer:
      "Order cancellation is not currently available in this frontend demonstration. This functionality can be connected when the backend supports it.",
  },
  {
    category: "Payments",
    question: "Which payment methods are available?",
    answer:
      "Cash on Delivery is available in the current demo checkout. Online payment integration is planned for a later stage.",
  },
  {
    category: "Delivery",
    question: "How much does shipping cost?",
    answer:
      "The current demo offers free shipping on orders of ₹999 or more. Orders below ₹999 have a demo shipping charge of ₹49.",
  },
  {
    category: "Returns",
    question: "How can I return a product?",
    answer:
      "Returns and refunds are not yet connected to a backend service. Please contact the support team when official support details are available.",
  },
  {
    category: "Account",
    question: "How can I update my profile?",
    answer:
      "Open My Profile to update your personal details and manage saved delivery addresses.",
  },
];

const categories = [
  { name: "Orders", icon: ShoppingBag },
  { name: "Delivery", icon: Truck },
  { name: "Payments", icon: CreditCard },
  { name: "Returns", icon: RotateCcw },
  { name: "Account", icon: UserRound },
];

export default function HelpPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredFaqs =
    activeCategory === "All"
      ? faqs
      : faqs.filter((faq) => faq.category === activeCategory);

  return (
    <div className="support-page">
      <Navbar />

      <main className="support-container">
        <section className="help-hero">
          <span className="section-eyebrow">CUSTOMER CARE</span>
          <h1>How can we help you?</h1>
          <p>
            Find answers to common questions about shopping,
            orders, payments and your account.
          </p>
          <Link to="/contact" className="help-contact-btn">
            <MessageCircle size={17} />
            Contact Support
          </Link>
        </section>

        <section className="help-categories">
          <h2>Browse by topic</h2>

          <div className="help-category-grid">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.name}
                  className={`help-category ${
                    activeCategory === category.name ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveCategory(category.name);
                    setOpenFaq(null);
                  }}
                >
                  <Icon size={23} />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="faq-section">
          <div className="faq-heading">
            <div>
              <span className="section-eyebrow">QUICK ANSWERS</span>
              <h2>Frequently Asked Questions</h2>
            </div>

            <button
              type="button"
              className="faq-all-button"
              onClick={() => {
                setActiveCategory("All");
                setOpenFaq(0);
              }}
            >
              View All
            </button>
          </div>

          <div className="faq-list">
            {filteredFaqs.map((faq, index) => (
              <article className="faq-item" key={faq.question}>
                <button
                  type="button"
                  className="faq-question"
                  aria-expanded={openFaq === index}
                  onClick={() =>
                    setOpenFaq(openFaq === index ? null : index)
                  }
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={19}
                    className={openFaq === index ? "rotated" : ""}
                  />
                </button>

                {openFaq === index && (
                  <p className="faq-answer">{faq.answer}</p>
                )}
              </article>
            ))}

            {filteredFaqs.length === 0 && (
              <p>No questions found in this category.</p>
            )}
          </div>
        </section>

        <section className="help-bottom">
          <h2>Still need assistance?</h2>
          <p>Our contact page is available for further enquiries.</p>
          <Link to="/contact">Get in touch →</Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
