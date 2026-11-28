import { useId } from 'react';
import { BadgeCheck, Briefcase, Sparkles, Target } from 'lucide-react';
import { piecePath, knobDepth } from './piecePath';

// "The missing piece": the three things Voraq matches on (from the hero copy)
// already interlock; the role — the lime piece — waits beside its slot and
// snaps home when `snapped` is true (driven by the hero CTA).
const S = 200;
const KNOB = 172;
const PAD = knobDepth(KNOB) + 40;

const PIECES = [
  { key: 'skills', label: 'Skills', Icon: Sparkles, x: 0, y: 0, edges: { right: 1, bottom: -1 }, fill: 'var(--pz-a)', ink: 'var(--pz-a-ink)' },
  { key: 'experience', label: 'Experience', Icon: Briefcase, x: S, y: 0, edges: { left: -1, bottom: 1 }, fill: 'var(--pz-b)', ink: 'var(--pz-b-ink)' },
  { key: 'ambitions', label: 'Ambitions', Icon: Target, x: 0, y: S, edges: { top: 1, right: -1 }, fill: 'var(--pz-c)', ink: 'var(--pz-c-ink)' },
];
const ROLE = { x: S, y: S, edges: { top: -1, left: 1 } };

const Label = ({ Icon, children, color }) => (
  <g style={{ color }}>
    <Icon x={S / 2 - 13} y={S / 2 - 32} width={26} height={26} strokeWidth={2} aria-hidden="true" />
    <text
      x={S / 2}
      y={S / 2 + 22}
      textAnchor="middle"
      fill="currentColor"
      style={{ font: '600 19px var(--font-sans)', letterSpacing: '-0.01em' }}
    >
      {children}
    </text>
  </g>
);

const HeroPuzzle = ({ snapped = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const shadowId = `pz-shadow-${uid}`;
  const rolePath = piecePath(S, S, ROLE.edges, { knob: KNOB, radius: 18 });

  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${2 * S + 2 * PAD} ${2 * S + 2 * PAD}`}
      className={`hero-puzzle ${snapped ? 'is-snapped' : ''} ${className}`}
      role="img"
      aria-label="Your skills, experience and ambitions fitting together with the right role"
    >
      <defs>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" style={{ floodColor: 'var(--pz-shadow)' }} />
        </filter>
      </defs>

      <g transform={`rotate(-5 ${S} ${S})`}>
        {/* Empty slot the role belongs in */}
        <path
          d={rolePath}
          transform={`translate(${ROLE.x} ${ROLE.y})`}
          fill="var(--pz-slot)"
          stroke="var(--pz-slot-line)"
          strokeWidth="2"
          strokeDasharray="7 7"
        />

        <g filter={`url(#${shadowId})`}>
          {PIECES.map(({ key, label, Icon, x, y, edges, fill, ink }) => (
            <g key={key} transform={`translate(${x} ${y})`}>
              <path
                d={piecePath(S, S, edges, { knob: KNOB, radius: 18 })}
                fill={fill}
                stroke="var(--pz-seam)"
                strokeWidth="5"
                paintOrder="stroke"
                strokeLinejoin="round"
              />
              <Label Icon={Icon} color={ink}>{label}</Label>
            </g>
          ))}
        </g>

        {/* The role: offset and tilted until the CTA pulls it home */}
        <g transform={`translate(${ROLE.x} ${ROLE.y})`}>
          <g className="hero-puzzle__role" filter={`url(#${shadowId})`}>
            <path d={rolePath} fill="var(--pz-d)" stroke="var(--pz-seam)" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round" />
            <Label Icon={BadgeCheck} color="var(--pz-d-ink)">The role</Label>
          </g>
        </g>
      </g>
    </svg>
  );
};

export default HeroPuzzle;
