
import { Link } from "react-router-dom";

interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({
  className = "",
}: BrandLogoProps) {
  return (
    <Link to="/" className={`brand-logo ${className}`}>
      <img
        src="/images/alohomora-logo.png"
        alt="Alohomora"
        className="brand-logo-image"
      />
      <span>Alohomora</span>
    </Link>
  );
}
