import type { CSSProperties } from "react";

export type MascotMood =
  | "idle"
  | "email"
  | "password"
  | "peeking"
  | "error"
  | "success";

interface MascotProps {
  mood: MascotMood;
  tilt?: { x: number; y: number };
}

export default function Mascot({
  mood,
  tilt = { x: 0, y: 0 },
}: MascotProps) {
  const messages: Record<MascotMood, string> = {
    idle: "Your bag of happy finds!",
    email: "Welcome back! ✨",
    password: "No peeking! 🙈",
    peeking: "Just a little peek! 👀",
    error: "Oops! Try again?",
    success: "Let's go shopping! 🎉",
  };

  const style: CSSProperties = {
    "--tilt-x": `${tilt.x * 5}px`,
    "--tilt-y": `${tilt.y * 4}px`,
    "--tilt-rotate": `${tilt.x * 1.5}deg`,
  } as CSSProperties;

  return (
    <div className={`alo-mascot-stage mood-${mood}`} style={style}>
      <div className="alo-mascot-glow" />

      <div className="alo-mascot-character">
        <img
          className="alo-mascot-image"
          src="/images/alo-bag-mascot.png"
          alt="Alohomora green shopping bag mascot"
          draggable={false}
        />

        {/* Closed-eye expression */}
        <svg
          className="alo-mascot-eyes"
          viewBox="0 0 1312 1199"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="alo-closed-eye"
            d="M 510 475 Q 558 510 605 475"
          />
          <path
            className="alo-closed-eye"
            d="M 765 475 Q 812 510 860 475"
          />
        </svg>
      </div>

      <div className="alo-mascot-speech" aria-live="polite">
        {messages[mood]}
      </div>

      <div className="alo-mascot-shadow" />
    </div>
  );
}