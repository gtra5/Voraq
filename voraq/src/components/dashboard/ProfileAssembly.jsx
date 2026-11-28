import { piecePath, knobDepth } from '../puzzle/piecePath';

// Profile readiness drawn with the homepage's piece geometry: one interlocking
// piece per completed step, dashed empty slots for what's still missing.
const W = 56;
const H = 44;
const KNOB = 40;
const PAD = knobDepth(KNOB) + 4;

const ProfileAssembly = ({ done, total, className = '' }) => {
  const pieces = Array.from({ length: total }, (_, i) => ({
    i,
    filled: i < done,
    d: piecePath(W, H, { left: i ? -1 : 0, right: i === total - 1 ? 0 : 1 }, { knob: KNOB, radius: 8 }),
  }));

  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${W * total + 2 * PAD} ${H + 2 * PAD}`}
      className={`block h-auto w-full overflow-visible ${className}`}
      role="img"
      aria-label={`${done} of ${total} profile steps complete`}
    >
      {pieces.filter((p) => !p.filled).map(({ i, d }) => (
        <path
          key={`slot-${i}`}
          d={d}
          transform={`translate(${i * W} 0)`}
          fill="var(--assembly-slot)"
          stroke="var(--assembly-slot-line)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {pieces.filter((p) => p.filled).map(({ i, d }) => (
        <g key={`piece-${i}`} transform={`translate(${i * W} 0)`}>
          <path
            className="assembly__piece"
            style={{ '--i': i }}
            d={d}
            fill="var(--assembly-piece)"
            stroke="var(--assembly-seam)"
            strokeWidth="3"
            paintOrder="stroke"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
};

export default ProfileAssembly;
