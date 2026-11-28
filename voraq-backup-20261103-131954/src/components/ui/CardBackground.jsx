import { useId } from 'react';
import cardPattern from '../../assets/Vector (5).png';

// One card path for the whole system — every card clips to this shape.
const CARD_PATH =
  'M143.227 0C153.996 0 162.727 8.73045 162.727 19.5C162.727 30.2696 171.457 39 182.227 39H193.363C210.283 39 224 52.7165 224 69.6367V161C224 180.33 208.33 196 189 196H35C15.67 196 0 180.33 0 161V35C0 15.67 15.67 0 35 0H143.227Z';

// The exact shape of the corner cutout — traced using the same curve
// CARD_PATH already uses in that corner, closed off by the two outer
// edges. This is what the company logo clips into on the "job" variant.
const NOTCH_PATH =
  'M224 0H143.227C153.996 0 162.727 8.73045 162.727 19.5C162.727 30.2696 171.457 39 182.227 39H193.363C210.283 39 224 52.7165 224 69.6367Z';

// Variant crop / placement of the arc pattern, one per use-case.
const VARIANTS = {
  job: { x: -64, y: 64, w: 224, h: 224 },
  generic: { x: 0, y: 0, w: 224, h: 224 },
};

// Card base is var(--card-base); the green var(--card-accent) surface is
// drawn on top, gated by the arc pattern's luminance mask and clipped to
// CARD_PATH. Same markup works in both themes — only the values change.
//
// For variant="job", the corner cutout in CARD_PATH doubles as a window
// for the company logo — pass logoUrl (and logoInitial as a fallback)
// to fill it. Falls back to an initial on a brand-color tile if no logo.
const CardBackground = ({ variant = 'generic', logoUrl, logoInitial }) => {
  const v = VARIANTS[variant] || VARIANTS.generic;
  const uuid = useId();

  const maskId = `arc-mask-${uuid}`;
  const clipId = `card-clip-${uuid}`;
  const notchId = `notch-clip-${uuid}`;

  const showLogoSlot = variant === 'job';

  return (
    <svg
      viewBox="0 0 224 196"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" mask-type="luminance">
          <image
            href={cardPattern}
            x={v.x}
            y={v.y}
            width={v.w}
            height={v.h}
            preserveAspectRatio="none"
          />
        </mask>
        <clipPath id={clipId}>
          <path d={CARD_PATH} />
        </clipPath>
        {showLogoSlot && (
          <clipPath id={notchId}>
            <path d={NOTCH_PATH} />
          </clipPath>
        )}
      </defs>

      <path d={CARD_PATH} style={{ fill: 'var(--card-base)' }} />
      <rect
        x="0"
        y="0"
        width="224"
        height="196"
        style={{ fill: 'var(--card-accent)' }}
        mask={`url(#${maskId})`}
        clipPath={`url(#${clipId})`}
      />

      {showLogoSlot &&
        (logoUrl ? (
          <image
            href={logoUrl}
            x="290"
            y="-9"
            width="92"
            height="92"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${notchId})`}
          />
        ) : (
          <g clipPath={`url(#${notchId})`}>
            <rect
              x="143.227"
              y="0"
              width="80.773"
              height="69.6367"
              style={{ fill: 'var(--brand-primary)' }}
            />
            <text
              x="183.6"
              y="34.8"
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fill: 'var(--text-on-accent)', fontSize: 28, fontWeight: 600 }}
            >
              {logoInitial || ''}
            </text>
          </g>
        ))}
    </svg>
  );
};

export default CardBackground;