
import { useEffect, useState, type CSSProperties } from "react";

export type MascotMood =
  | "idle"
  | "email"
  | "password"
  | "forgot"
  | "forgot-email"
  | "forgot-typing"
  | "peeking"
  | "error"
  | "success"
  | "register";

interface Props {
  mood?: MascotMood;
}

interface EyeOffset {
  x: number;
  y: number;
}

export default function AlohomoraMascot({ mood = "idle" }: Props) {
  const [eyeOffset, setEyeOffset] = useState<EyeOffset>({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const handleGlobalPointerMove = (event: PointerEvent) => {
      if (mood === "password") {
        setEyeOffset({ x: 0, y: 0 });
        return;
      }

      // Find the mascot stage anywhere on the page.
      const stage = document.querySelector(".alo-mascot-stage");

      if (!stage) return;

      const bounds = stage.getBoundingClientRect();

      // Approximate centre of the mascot's face.
      const faceX = bounds.left + bounds.width * 0.5;
      const faceY = bounds.top + bounds.height * 0.43;

      // Direction from the mascot's face towards the cursor.
      const dx = event.clientX - faceX;
      const dy = event.clientY - faceY;

      // Normalize direction so distance from mascot doesn't matter.
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance === 0) {
        setEyeOffset({ x: 0, y: 0 });
        return;
      }

      const directionX = dx / distance;
      const directionY = dy / distance;

      // Limit pupil movement to keep it inside the eyes.
      const maxEyeMovement = 7;

      setEyeOffset({
        x: directionX * maxEyeMovement,
        y: directionY * maxEyeMovement,
      });
    };

    const handleGlobalPointerLeave = () => {
      setEyeOffset({ x: 0, y: 0 });
    };

    window.addEventListener("pointermove", handleGlobalPointerMove);
    document.addEventListener("pointerleave", handleGlobalPointerLeave);

    return () => {
      window.removeEventListener("pointermove", handleGlobalPointerMove);
      document.removeEventListener("pointerleave", handleGlobalPointerLeave);
    };
  }, [mood]);

  const pupilStyle = {
    "--eye-x": `${mood === "password" ? 0 : eyeOffset.x}px`,
    "--eye-y": `${mood === "password" ? 0 : eyeOffset.y}px`,
  } as CSSProperties;

  return (
    <div
      className={`alo-mascot-stage mascot-${mood}`}
      role="img"
      aria-label="Animated Alohomora shopping bag mascot"
    >
      <div className="alo-mascot-shadow" />

      <div className="alo-mascot-character">
        <svg
          className="alo-mascot-svg"
          viewBox="0 0 420 470"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bagFront" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4e9b19" />
              <stop offset=".48" stopColor="#267b08" />
              <stop offset="1" stopColor="#145006" />
            </linearGradient>

            <linearGradient id="bagSide" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#103e05" />
              <stop offset="1" stopColor="#286d0b" />
            </linearGradient>

            <linearGradient id="cream" x1="0" y1="0" x2=".8" y2="1">
              <stop offset="0" stopColor="#fffef0" />
              <stop offset="1" stopColor="#e9d9ad" />
            </linearGradient>

            <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff8dc" />
              <stop offset=".55" stopColor="#e8d3a0" />
              <stop offset="1" stopColor="#b58b43" />
            </linearGradient>

            <radialGradient id="eyeWhite">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#e8dfc3" />
            </radialGradient>

            <radialGradient id="iris">
              <stop offset="0" stopColor="#52642a" />
              <stop offset=".7" stopColor="#26340e" />
              <stop offset="1" stopColor="#111907" />
            </radialGradient>

            <filter id="bagShadow" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow
                dx="0"
                dy="9"
                stdDeviation="7"
                floodColor="#25452b"
                floodOpacity=".2"
              />
            </filter>
          </defs>

          {/* Legs */}
          <g className="mascot-left-leg">
            <path
              d="M145 352 L137 408 Q136 421 150 424 L169 424 Q180 422 181 410 L185 356Z"
              fill="#194b09"
            />
            <path
              d="M127 411 Q144 401 176 411 L188 433 Q190 449 171 453 L123 449 Q110 442 117 427Z"
              fill="#39830d"
            />
            <path
              d="M119 432 Q148 440 184 431 L188 446 Q183 459 164 459 L124 455 Q112 449 119 432Z"
              fill="url(#cream)"
            />
            <path
              d="M132 421 Q150 415 171 422 M130 432 Q150 426 175 433"
              fill="none"
              stroke="#fff8df"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>

          <g className="mascot-right-leg">
            <path
              d="M236 353 L241 410 Q242 422 255 424 L273 421 Q284 417 279 404 L271 352Z"
              fill="#194b09"
            />
            <path
              d="M237 412 Q264 403 290 415 L302 435 Q304 450 286 453 L242 452 Q227 447 229 432Z"
              fill="#39830d"
            />
            <path
              d="M230 434 Q264 441 299 432 L302 447 Q297 459 279 460 L239 456 Q226 450 230 434Z"
              fill="url(#cream)"
            />
            <path
              d="M245 422 Q263 416 286 422 M245 434 Q266 428 291 434"
              fill="none"
              stroke="#fff8df"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>

          {/* Handle */}
          <g fill="none" stroke="#b98e48" strokeWidth="17" strokeLinecap="round">
            <path d="M125 115 C116 8 294 4 294 115" />
          </g>

          <g fill="none" stroke="url(#gold)" strokeWidth="12" strokeLinecap="round">
            <path d="M125 115 C116 8 294 4 294 115" />
          </g>

          {/* Side of the bag */}
          <path
            d="M88 128 Q96 111 119 110 L134 356 Q134 371 119 375 L82 352 Q72 342 75 322Z"
            fill="url(#bagSide)"
          />

          {/* Left arm */}
          <g className="mascot-left-arm">
            <path
              d="M105 250 Q76 245 59 261"
              fill="none"
              stroke="#174a09"
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M62 259 Q40 239 28 253 Q18 266 34 280 L56 294 Q70 302 83 288 Q94 274 77 263Z"
              fill="url(#cream)"
              stroke="#dfd0a8"
              strokeWidth="2"
            />
            <path
              d="M36 260 L19 250 M39 271 L17 268 M47 281 L29 287"
              fill="none"
              stroke="#e6d7b5"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>

          {/* Right arm */}
          <g className="mascot-right-arm">
            <path
              d="M311 250 Q340 245 357 261"
              fill="none"
              stroke="#174a09"
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M355 259 Q377 239 389 253 Q399 266 383 280 L361 294 Q347 302 334 288 Q323 274 340 263Z"
              fill="url(#cream)"
              stroke="#dfd0a8"
              strokeWidth="2"
            />
            <path
              d="M381 260 L398 250 M378 271 L400 268 M370 281 L388 287"
              fill="none"
              stroke="#e6d7b5"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>

          {/* Main body */}
          <g className="mascot-torso" filter="url(#bagShadow)">
            <path
              d="M112 105 Q112 91 132 91 L291 91 Q310 92 313 111 L330 326 Q332 354 306 359 L115 359 Q91 357 91 334Z"
              fill="url(#bagFront)"
              stroke="#1d6109"
              strokeWidth="3"
            />
            <path
              d="M112 112 Q118 99 132 99 L291 99 Q303 100 306 115"
              fill="none"
              stroke="#8bc84a"
              strokeWidth="5"
              opacity=".35"
              strokeLinecap="round"
            />
          </g>

          {/* Handle rings */}
          <g fill="#bd8740" stroke="#8c5b25" strokeWidth="2">
            <circle cx="126" cy="111" r="12" />
            <circle cx="294" cy="111" r="12" />
          </g>

          <g fill="url(#gold)">
            <circle cx="126" cy="111" r="8" />
            <circle cx="294" cy="111" r="8" />
          </g>

          {/* Face */}
          <g className="mascot-face">
            <g
              className="mascot-brows"
              fill="none"
              stroke="#153b08"
              strokeWidth="7"
              strokeLinecap="round"
            >
              <path d="M147 159 Q160 148 173 155" />
              <path d="M245 155 Q260 146 274 159" />
            </g>

            {/* Eyes */}
            <g className="mascot-eyes">
              {/* Left eye */}
              <g>
                <ellipse
                  cx="161"
                  cy="194"
                  rx="28"
                  ry="34"
                  fill="url(#eyeWhite)"
                />

                <g className="mascot-pupil" style={pupilStyle}>
                  <ellipse
                    cx="165"
                    cy="198"
                    rx="17"
                    ry="24"
                    fill="url(#iris)"
                  />
                  <ellipse cx="170" cy="185" rx="6" ry="8" fill="#fff" />
                  <ellipse
                    cx="155"
                    cy="205"
                    rx="3"
                    ry="4"
                    fill="#fff"
                    opacity=".65"
                  />
                </g>
              </g>

              {/* Right eye */}
              <g>
                <ellipse
                  cx="259"
                  cy="194"
                  rx="28"
                  ry="34"
                  fill="url(#eyeWhite)"
                />

                <g className="mascot-pupil" style={pupilStyle}>
                  <ellipse
                    cx="255"
                    cy="198"
                    rx="17"
                    ry="24"
                    fill="url(#iris)"
                  />
                  <ellipse cx="260" cy="185" rx="6" ry="8" fill="#fff" />
                  <ellipse
                    cx="245"
                    cy="205"
                    rx="3"
                    ry="4"
                    fill="#fff"
                    opacity=".65"
                  />
                </g>
              </g>
            </g>

            {/* Closed eyelids */}
            <g className="mascot-closed-eyes">
              <path
                d="M133 190 Q161 158 189 190"
                fill="none"
                stroke="#173d0a"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M231 190 Q259 158 287 190"
                fill="none"
                stroke="#173d0a"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <g
                fill="none"
                stroke="#173d0a"
                strokeWidth="4"
                strokeLinecap="round"
              >
                <path d="M143 179 L137 170 M153 171 L150 160 M166 169 L167 157" />
                <path d="M253 169 L252 157 M266 171 L269 160 M277 179 L283 170" />
              </g>
            </g>

            {/* Blush */}
            <ellipse
              cx="119"
              cy="231"
              rx="17"
              ry="9"
              fill="#f5a45e"
              opacity=".65"
            />
            <ellipse
              cx="301"
              cy="231"
              rx="17"
              ry="9"
              fill="#f5a45e"
              opacity=".65"
            />

            {/* Mouth */}
            <g className="mascot-mouth">
              <path
                d="M183 222 Q210 237 237 222 Q239 255 211 260 Q185 256 183 222Z"
                fill="#4b080b"
              />
              <path
                d="M188 241 Q210 231 232 241 Q222 259 207 256 Q195 254 188 241Z"
                fill="#ff7778"
              />
              <path
                d="M188 224 Q210 235 232 224"
                fill="none"
                stroke="#7b1714"
                strokeWidth="3"
              />
            </g>
          </g>

          {/* Logo */}
          <g
            className="mascot-logo"
            fill="none"
            stroke="#fff8df"
            strokeWidth="6"
            strokeLinecap="round"
          >
            <path d="M190 303 Q190 279 210 279 Q230 279 230 303" />
            <path
              d="M181 322 L202 307 L227 322 L242 345 L211 345 L197 331 L181 345 L164 345Z"
              fill="#fff8df"
              stroke="none"
            />
            <path
              d="M191 340 L233 310"
              stroke="#2d790c"
              strokeWidth="5"
            />
            <path
              d="M255 295 L260 306 L271 310 L260 314 L255 326 L250 314 L239 310 L250 306Z"
              fill="#fff8df"
              stroke="none"
            />
          </g>

          {/* Hands */}
          <g className="mascot-cover-left">
            <path
              d="M136 284 Q126 278 124 267 L119 239 Q117 229 125 226 Q133 225 135 235 L139 254 L141 226 Q142 216 151 218 Q160 219 157 230 L155 255 L161 235 Q165 226 173 231 Q181 236 175 246 L166 272 Q160 286 148 289Z"
              fill="url(#cream)"
              stroke="#d8c79f"
              strokeWidth="2.5"
            />
          </g>

          <g className="mascot-cover-right">
            <path
              d="M284 284 Q294 278 296 267 L301 239 Q303 229 295 226 Q287 225 285 235 L281 254 L279 226 Q278 216 269 218 Q260 219 263 230 L265 255 L259 235 Q255 226 247 231 Q239 236 245 246 L254 272 Q260 286 272 289Z"
              fill="url(#cream)"
              stroke="#d8c79f"
              strokeWidth="2.5"
            />
          </g>
        </svg>
      </div>

      <div className="alo-mascot-speech" aria-live="polite">
        {mood === "password" && "No peeking! 🙈"}
        {mood === "email" && "Yay! You are logging in "}
        {mood === "peeking" && "Just a little peek! 👀"}
        {mood === "error" && "Oops! Try again?"}
        {mood === "forgot" && "Lost your password? I've got you! 💚"}
        {mood === "forgot-email" && "Let's find your account! 👀"}
        {mood === "forgot-typing" && "Is this the right email? ✨"}
        {mood === "success" && "Yay! Let's go! ✨"}
        {mood === "register" && "Let's be friends! 💚"}
        {mood === "idle" && "Heyy, Welcome to Alohomora!"}
      </div>
    </div>
  );
}
