import { Link } from "react-router-dom";

export function LogoMark({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="TravelEase logo">
      <defs>
        <linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bfe8e2" />
          <stop offset="1" stopColor="#d9d0f5" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#logoBg)" />
      <path
        d="M9 40 C 20 22, 42 20, 55 31"
        fill="none"
        stroke="#ff9b7d"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 6"
      />
      <path d="M47 15 L17 29 L28 34 L33 47 Z" fill="#2f6f6d" />
      <path d="M47 15 L28 34 L30 42 Z" fill="#5fa6a2" />
    </svg>
  );
}

export function LogoLink() {
  return (
    <Link to="/" className="logo" style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <LogoMark />
      <div style={{ lineHeight: 1.05 }}>
        <div>
          <strong style={{ color: "var(--primary-dark)" }}>Travel</strong>
          <strong style={{ color: "var(--accent-dark)" }}>Ease</strong>
        </div>
        <div style={{ fontSize: 10, letterSpacing: 2.5, color: "var(--muted)", fontWeight: 600 }}>
          HOLIDAYS &amp; TOURS
        </div>
      </div>
    </Link>
  );
}

// END