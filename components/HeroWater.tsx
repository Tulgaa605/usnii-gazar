export function HeroWater({ src }: { src: string }) {
  const image = src.replace(/["\\()]/g, "");
  return (
    <div className="hero-water" aria-hidden="true">
      <div className="hero-water-photo" style={{ backgroundImage: `url("${image}")` }} />
      <div className="hero-water-veil" />
      <svg className="hero-water-waves" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <g className="tide">
          <path d="M-80 170c160 48 280-52 440 0s280 52 440 0 280-52 440 0 200 36 280 8v150H-80Z" fill="rgba(255,255,255,.16)" />
        </g>
        <g className="tide slow">
          <path d="M-80 214c180-42 300 46 460 0s280-46 440 0 300 42 460 4 180-24 240 0v110H-80Z" fill="rgba(255,255,255,.12)" />
        </g>
      </svg>
    </div>
  );
}
