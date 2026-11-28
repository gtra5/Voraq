export default function HeroPattern({ scale = 0.25, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id="hp-clip">
          <rect width="200" height="200" />
        </clipPath>

        {/* one 200x200 tile, copied from your export */}
        <g id="hp-tile" clipPath="url(#hp-clip)">
          <rect width="200" height="200" fill="#59008C" />
          <rect x="-40" y="20" width="300" height="30" transform="rotate(-45 -40 20)" fill="#730DB3" fillOpacity="0.6" />
          <rect x="-40" y="90" width="300" height="30" transform="rotate(-45 -40 90)" fill="#8C1AD9" fillOpacity="0.5" />
          <rect x="-40" y="160" width="300" height="30" transform="rotate(-45 -40 160)" fill="#660099" fillOpacity="0.5" />
          <rect x="90" y="50" width="20" height="20" transform="rotate(-45 90 50)" fill="#A633F2" fillOpacity="0.4" />
          <rect x="30" y="130" width="20" height="20" transform="rotate(-45 30 130)" fill="#A633F2" fillOpacity="0.4" />
        </g>

        {/* brick layout: one tile on top, two half-offset tiles below */}
        <pattern
          id="hp-pattern"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale})`}
        >
          <use href="#hp-tile" />
          <use href="#hp-tile" transform="translate(-5 200)" />
          <use href="#hp-tile" transform="translate(5 200)" />
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill="url(#hp-pattern)" />
    </svg>
  );
}