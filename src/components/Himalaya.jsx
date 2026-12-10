// Himalayan scenery built from SVG and CSS. Decorative only, so every element is aria-hidden.

// Layered ridge: distant ice ranges, snow-capped peaks, then green bugyal slopes.
export function Ridge() {
  return (
    <svg
      className="ridge"
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="ridge__far"
        d="M0 210 L120 140 L220 190 L340 96 L470 178 L590 118 L720 206 L840 132 L980 196 L1100 92 L1230 178 L1340 124 L1440 168 L1440 360 L0 360Z"
      />
      <path
        className="ridge__mid"
        d="M0 250 L150 170 L290 230 L420 150 L560 240 L700 176 L850 252 L990 162 L1130 236 L1270 170 L1440 236 L1440 360 L0 360Z"
      />
      <path
        className="ridge__snow"
        d="M330 110 L345 128 L338 124 L330 132 L322 124 L315 128Z M1090 106 L1106 126 L1098 122 L1090 130 L1082 122 L1074 126Z M580 134 L594 150 L587 147 L580 154 L573 147 L566 150Z"
      />
      <path
        className="ridge__near"
        d="M0 300 C180 250 300 280 460 300 S760 262 920 290 S1220 256 1440 296 L1440 360 L0 360Z"
      />
      <path
        className="ridge__front"
        d="M0 330 C240 300 420 326 640 318 S1020 300 1220 324 S1400 318 1440 322 L1440 360 L0 360Z"
      />
    </svg>
  );
}

// Drifting snowfall. Each flake is placed with fixed values so renders are stable.
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 3 + ((i * 7) % 4),
  duration: 9 + (i % 8),
  delay: -((i * 3) % 11),
}));

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

// A string of prayer flags swaying across the top of the hero.
const FLAG_COLORS = ["#2b7de9", "#ffffff", "#2e9d4f", "#e53935", "#f5c518"];

export function PrayerFlags() {
  return (
    <div className="flags" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className="flag"
          style={{
            background: FLAG_COLORS[i % 5],
            animationDelay: `${(i % 6) * -0.6}s`,
          }}
        />
      ))}
    </div>
  );
}
