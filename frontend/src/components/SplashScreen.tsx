
type SplashScreenProps = {
  exiting?: boolean;
};

// Replace these URLs with your own product images whenever you want.
const productImages = [
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=85",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=85",
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&q=85",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&q=85",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=700&q=85",
  "https://images.unsplash.com/photo-1503602642458-232111445657?w=700&q=85",
  "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=700&q=85",
];

function TunnelTrack({ side }: { side: "left" | "right" }) {
  return (
    <div className={`tunnel-track tunnel-track-${side}`} aria-hidden="true">
      {productImages.map((image, index) => (
        <div
          key={`${side}-${index}`}
          className={`tunnel-product tunnel-product-${index + 1}`}
          style={{
            backgroundImage: `url("${image}")`,
            animationDelay: `${index * -0.875}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function SplashScreen({
  exiting = false,
}: SplashScreenProps) {
  return (
    <div
      className={`alo-tunnel-splash ${exiting ? "is-exiting" : ""}`}
      role="status"
      aria-label="Loading Alohomora"
    >
      <div className="tunnel-background-glow" />

      {/* Mirrored 3D product corridors */}
      <TunnelTrack side="left" />
      <TunnelTrack side="right" />

      {/* Central logo safe zone */}
      <div className="tunnel-brand">
        <img
          src="/images/alohomora-logo.png"
          alt="Alohomora official logo"
          className="tunnel-brand-logo"
        />

        <h1>ALOHOMORA</h1>

        <p>THOUGHTFUL FINDS FOR EVERYDAY LIVING</p>

        <div className="tunnel-loading-line">
          <span />
        </div>
      </div>

      <div className="tunnel-bottom-text">
        DISCOVER. SHOP. ENJOY.
      </div>
    </div>
  );
}
