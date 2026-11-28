import { motion, useReducedMotion } from 'framer-motion';
import { statusLabel } from '../../utils/statuses';

// Which statuses represent a terminal negative state
const NEGATIVE = new Set(['rejected', 'withdrawn']);
// Which represent success
const POSITIVE = new Set(['offered', 'hired']);

const COLOR = {
  active: 'var(--brand)',
  negative: 'var(--danger)',
  positive: 'var(--success)',
  dim: 'var(--line-strong)',
};

// The forward progression path
const TRACK = ['pending', 'reviewed', 'shortlisted', 'interview', 'offered'];

// Application journey drawn as an arc, one milestone per stage.
const StatusTracker = ({ status }) => {
  const reduceMotion = useReducedMotion();
  const isNegative = NEGATIVE.has(status);
  const isPositive = POSITIVE.has(status);
  const trackIndex = TRACK.indexOf(status);
  // For hired, treat same as offered position
  const activeIndex = status === 'hired' ? TRACK.length - 1 : Math.max(trackIndex, 0);
  const progress = isNegative ? 0 : activeIndex / (TRACK.length - 1);
  const arcColor = isNegative ? COLOR.negative : isPositive ? COLOR.positive : COLOR.active;

  // Arc geometry
  const W = 400, H = 70;
  const pad = 24;
  const cx = W / 2, cy = H + 10;
  const rx = (W - pad * 2) / 2, ry = H;
  const arcPath = `M ${pad} ${H} A ${rx} ${ry} 0 0 1 ${W - pad} ${H}`;

  const dotAt = (i) => {
    const t = i / (TRACK.length - 1);
    const angle = Math.PI * (1 - t);
    return { x: cx + rx * Math.cos(angle), y: cy - ry * Math.sin(angle) };
  };

  return (
    <div className="w-full">
      <svg viewBox={`0 -8 ${W} ${H + 30}`} className="w-full overflow-visible" role="img" aria-label={`Application status: ${statusLabel(status)}`}>
        <path d={arcPath} stroke={COLOR.dim} strokeWidth={2} fill="none" />
        {progress > 0 && <motion.path
          d={arcPath}
          stroke={arcColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: reduceMotion ? progress : 0 }}
          animate={{ pathLength: progress }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />}
        {TRACK.map((s, i) => {
          const { x, y } = dotAt(i);
          const passed = !isNegative && i <= activeIndex;
          const isCurrent = i === activeIndex && !isNegative;
          return (
            <g key={s}>
              {isCurrent && <circle cx={x} cy={y} r={12} fill="none" stroke={arcColor} strokeWidth={1.5} opacity={0.35} />}
              <circle cx={x} cy={y} r={isCurrent ? 7 : 5} fill={passed ? arcColor : 'var(--surface)'} stroke={passed ? arcColor : COLOR.dim} strokeWidth={2} />
              <text
                x={x}
                y={y + (i % 2 === 0 ? -18 : 24)}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isCurrent ? 700 : 500}
                fill={passed ? 'var(--ink)' : 'var(--ink-3)'}
                fontFamily="var(--font-sans)"
              >
                {statusLabel(s)}
              </text>
            </g>
          );
        })}
      </svg>

      {(isNegative || status === 'hired') && (
        <p className="mt-2 text-center text-sm font-medium" style={{ color: arcColor }}>
          {status === 'hired' ? 'You were hired for this role.' : status === 'withdrawn' ? 'You withdrew this application.' : 'This application was not successful.'}
        </p>
      )}
    </div>
  );
};

export default StatusTracker;
