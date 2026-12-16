export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 640 720" role="img" aria-label="Усны хийсвэр дүрс">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e7fbff" />
          <stop offset="1" stopColor="#c9f3ee" />
        </linearGradient>
      </defs>
      <rect width="640" height="720" rx="36" fill="url(#hg)" />
      <circle className="ripple" cx="470" cy="150" r="70" fill="none" stroke="#f0c36a" strokeWidth="2" />
      <circle className="ripple delay" cx="470" cy="150" r="110" fill="none" stroke="#7edcd4" strokeWidth="1.4" />
      <circle className="sun" cx="470" cy="150" r="34" fill="#f6d48a" />
      <path d="M40 300c80-90 120-20 190-70 80-56 120 20 210-10 70-24 110 10 160 40v80H40z" fill="#8fd4cf" opacity=".85" />
      <g className="wave-shift">
        <path d="M0 430c80 40 120-30 200 0s130 50 210 10 120-50 230 0v290H0z" fill="#ffffff" />
        <path d="M0 520c90 30 140-40 230-10s150 60 240 16 120-36 170 4v190H0z" fill="#7ed0cb" />
        <path d="M30 560c90-30 150 40 250 8s160-46 250-8" fill="none" stroke="#0f8f86" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
