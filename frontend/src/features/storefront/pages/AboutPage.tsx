
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

export default function AboutPage() {
  return (
    <div className="storefront-page about-page">
      <Navbar />

      <main className="about-content">
        <section className="about-hero about-animate">
          <span className="store-eyebrow">OUR STORY</span>

          <h1>Thoughtful Finds for Everyday Living</h1>

          <p>
            Alohomora is a multi-vendor marketplace bringing together
            unique products and trusted sellers. We make discovering
            beautiful, useful and everyday essentials easier.
          </p>
        </section>

        <section className="about-section about-animate about-delay-1">
          <h2>Who We Are</h2>

          <p>
            We believe shopping should be simple, enjoyable and full of
            discovery. Our marketplace connects customers with vendors
            offering products across fashion, electronics, home and
            living, beauty, sports and books.
          </p>
        </section>

        <section className="about-section about-animate about-delay-2">
          <h2>What We Believe In</h2>

          <div className="about-values">
            <article>
              <h3>Quality</h3>
              <p>Discover products selected with care.</p>
            </article>

            <article>
              <h3>Trust</h3>
              <p>Enjoy a reliable and secure shopping experience.</p>
            </article>

            <article>
              <h3>Convenience</h3>
              <p>Explore multiple categories in one marketplace.</p>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
