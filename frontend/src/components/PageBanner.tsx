
import { Link } from "react-router-dom";
import { Leaf, ArrowRight } from "lucide-react";

interface PageBannerProps {
  eyebrow: string;
  title: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
}

export default function PageBanner({
  eyebrow,
  title,
  description,
  buttonText,
  buttonLink,
}: PageBannerProps) {
  const handleBannerClick = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    if (!buttonLink?.startsWith("#")) return;

    const targetId = buttonLink.substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      event.preventDefault();

      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${buttonLink}`
      );
    }
  };

  return (
    <section className="store-page-banner">
      <div className="store-page-banner-content">
        <span className="store-eyebrow">
          <Leaf size={15} />
          {eyebrow}
        </span>

        <h1>{title}</h1>

        <p>{description}</p>

        {buttonText && buttonLink && (
          <Link
            to={buttonLink}
            onClick={handleBannerClick}
            className="store-primary-button banner-button"
          >
            {buttonText}
            <ArrowRight size={17} />
          </Link>
        )}
      </div>
    </section>
  );
}
