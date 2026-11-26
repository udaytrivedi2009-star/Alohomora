
import { Leaf } from "lucide-react";

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
}

export default function PageBanner({
  eyebrow = "ALOHoMORA COLLECTION",
  title,
  description,
}: PageBannerProps) {
  return (
    <section className="alo-page-banner">
      <div className="alo-banner-content">
        <span className="alo-banner-eyebrow">
          <Leaf size={15} />
          {eyebrow}
        </span>

        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="alo-banner-decoration" aria-hidden="true">
        <Leaf size={105} strokeWidth={0.8} />
      </div>
    </section>
  );
}
