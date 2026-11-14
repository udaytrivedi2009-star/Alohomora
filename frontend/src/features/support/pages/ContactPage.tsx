
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
} from "lucide-react";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [success, setSuccess] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Demo only: no message is sent to a server.
    setSuccess(true);
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="support-page">
      <Navbar />

      <main className="support-container">
        <div className="support-heading">
          <span className="section-eyebrow">WE'RE HERE TO HELP</span>
          <h1>Contact Us</h1>
          <p>Have a question? We'd love to hear from you.</p>
        </div>

        <div className="contact-layout">
          <section className="contact-information">
            <h2>Get in touch</h2>
            <p>
              Reach out to us for questions about products, orders or
              your shopping experience.
            </p>

            <div className="contact-info-item">
              <span><Mail size={20} /></span>
              <div>
                <strong>Email Support</strong>
                <p>support@example.com</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><Phone size={20} /></span>
              <div>
                <strong>Phone Support</strong>
                <p>Contact details coming soon</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><Clock size={20} /></span>
              <div>
                <strong>Support Hours</strong>
                <p>Monday – Saturday</p>
              </div>
            </div>

            <div className="contact-info-item">
              <span><MapPin size={20} /></span>
              <div>
                <strong>Location</strong>
                <p>Business address coming soon</p>
              </div>
            </div>

            <div className="contact-help-note">
              <MessageCircle size={20} />
              <p>
                For common questions, visit our{" "}
                <Link to="/help">Help & Support</Link> page.
              </p>
            </div>
          </section>

          <section className="contact-form-card">
            <h2>Send us a message</h2>
            <p>Fill in the details below.</p>

            {success && (
              <div className="support-success">
                Your message has been recorded in this demo.
                No message has been sent to a support team.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label>
                Full Name *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter your name"
                />
              </label>

              <label>
                Email Address *
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="Enter your email"
                />
              </label>

              <label>
                Subject *
                <input
                  required
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  placeholder="What is this regarding?"
                />
              </label>

              <label>
                Your Message *
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Write your message here..."
                />
              </label>

              <button type="submit" className="support-submit-btn">
                Send Message <Send size={17} />
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
