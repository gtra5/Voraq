import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { piecePath, knobDepth } from '../puzzle/piecePath';

// "From search to progress": the four steps arrive as loose, tilted pieces and
// lock into one strip as the section scrolls into view — the journey assembling
// itself. Each piece carries a miniature of that step in the real product.
// Default (no JS / reduced motion) is fully assembled: --p falls back to 1.
const H_GEO = { w: 300, h: 340, knob: 196 };
const V_GEO = { w: 340, h: 196, knob: 136 };

const TONES = [
  { fill: 'var(--sunken)', title: 'text-ink', body: 'text-ink-2', num: 'text-brand-ink' },
  { fill: 'var(--brand-soft)', title: 'text-ink', body: 'text-ink-2', num: 'text-brand-ink' },
  { fill: 'var(--brand)', title: 'text-on-brand', body: 'text-on-brand/80', num: 'text-on-brand/70' },
  { fill: '#b6ff00', title: 'text-navy', body: 'text-navy/75', num: 'text-navy/60' },
];

// Where each piece starts before it's pulled into place (desktop / stacked).
const SCATTER = [
  { dx: '-54px', dy: '26px', r: '-7deg', mdx: '-14px', mdy: '-30px', mr: '-4deg' },
  { dx: '-18px', dy: '-22px', r: '5deg', mdx: '16px', mdy: '-12px', mr: '3deg' },
  { dx: '20px', dy: '30px', r: '-4deg', mdx: '-12px', mdy: '10px', mr: '-3deg' },
  { dx: '58px', dy: '-18px', r: '8deg', mdx: '14px', mdy: '30px', mr: '4deg' },
];

/* ── Step vignettes: tiny, abstracted slices of the product ─────────── */

const SignUpVignette = () => (
  <div className="w-full max-w-[12.5rem] rounded-2xl bg-surface p-3 shadow-[0_10px_24px_-14px_rgb(0_0_0/0.4)]">
    <div className="h-1.5 w-12 rounded-full bg-line-strong" />
    <div className="mt-2.5 flex h-8 items-center rounded-lg border border-line-strong bg-field px-2.5 text-[0.6875rem] text-ink-2">
      amara@mail.com<span className="journey__caret ml-px h-3.5 w-px bg-brand" />
    </div>
    <div className="mt-2 flex h-7 items-center justify-center rounded-full bg-brand text-[0.6875rem] font-semibold text-on-brand">Continue</div>
  </div>
);

const ProfileVignette = () => (
  <div className="w-full max-w-[12.5rem]">
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-on-brand">A</span>
      <div className="flex-1">
        <div className="h-2 w-20 rounded-full bg-ink/70" />
        <div className="mt-1.5 h-1.5 w-14 rounded-full bg-ink/25" />
      </div>
    </div>
    <div className="mt-3.5 flex flex-wrap gap-1.5">
      {['React', 'Figma', 'SQL', '+ Add skill'].map((s, i) => (
        <span key={s} className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ${i === 3 ? 'border border-dashed border-brand/50 text-brand-ink' : 'bg-surface text-brand-ink'}`}>
          {s}
        </span>
      ))}
    </div>
  </div>
);

const ApplyVignette = () => (
  <div className="relative h-[5.5rem] w-full max-w-[12.5rem]">
    <div className="absolute inset-x-4 top-0 h-14 rounded-xl bg-white/15" />
    <div className="absolute inset-x-2 top-2.5 h-14 rounded-xl bg-white/25" />
    <div className="absolute inset-x-0 top-5 rounded-xl bg-white p-2.5 shadow-[0_12px_24px_-12px_rgb(0_0_0/0.5)]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="h-2 w-20 rounded-full bg-navy/80" />
          <div className="mt-1.5 h-1.5 w-12 rounded-full bg-navy/25" />
        </div>
        <span className="flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[0.625rem] font-bold text-navy">
          <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden="true"><path d="M2.5 6.5 5 9l4.5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Sent
        </span>
      </div>
    </div>
  </div>
);

const TrackVignette = () => {
  // Same arc language as the in-app status tracker.
  const dots = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const a = Math.PI * (1 - t);
    return { x: 100 + 84 * Math.cos(a), y: 70 - 56 * Math.sin(a) };
  });
  return (
    <svg viewBox="0 0 200 84" className="w-full max-w-[12.5rem] overflow-visible" aria-hidden="true">
      <path d="M 16 70 A 84 56 0 0 1 184 70" fill="none" stroke="color-mix(in srgb, var(--navy) 20%, transparent)" strokeWidth="3" />
      <path d="M 16 70 A 84 56 0 0 1 159.4 30.4" fill="none" stroke="var(--navy)" strokeWidth="3" strokeLinecap="round" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={i === 3 ? 7 : 5} fill={i <= 3 ? 'var(--navy)' : '#b6ff00'} stroke="var(--navy)" strokeWidth="2" />
      ))}
      <circle className="journey__pulse" cx={dots[3].x} cy={dots[3].y} r="7" fill="none" stroke="var(--navy)" strokeWidth="1.5" />
    </svg>
  );
};

const VIGNETTES = [SignUpVignette, ProfileVignette, ApplyVignette, TrackVignette];

/* ── Piece shapes ────────────────────────────────────────────────────── */

const Shape = ({ geo, edges, fill, className }) => {
  const pad = knobDepth(geo.knob) + 6;
  const style = {
    left: `${(-pad / geo.w) * 100}%`,
    top: `${(-pad / geo.h) * 100}%`,
    width: `${((geo.w + 2 * pad) / geo.w) * 100}%`,
    height: `${((geo.h + 2 * pad) / geo.h) * 100}%`,
  };
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${geo.w + 2 * pad} ${geo.h + 2 * pad}`}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute overflow-visible ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path
        d={piecePath(geo.w, geo.h, edges, { knob: geo.knob, radius: 24 })}
        fill={fill}
        stroke="var(--journey-seam)"
        strokeWidth="6"
        paintOrder="stroke"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

const JourneyPuzzle = ({ steps }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'center 60%'] });
  const assembled = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <motion.ol
      ref={ref}
      className="journey mx-auto mt-16 flex max-w-2xl flex-col lg:mt-20 lg:max-w-none lg:flex-row"
      style={reduce ? undefined : { '--p': assembled }}
    >
      {steps.map((item, i) => {
        const last = i === steps.length - 1;
        const tone = TONES[i] || TONES[0];
        const Vignette = VIGNETTES[i];
        const s = SCATTER[i];
        return (
          <li
            key={item.step}
            className="journey__piece relative flex-1"
            style={{ zIndex: steps.length - i, '--dx': s.dx, '--dy': s.dy, '--r': s.r, '--mdx': s.mdx, '--mdy': s.mdy, '--mr': s.mr }}
          >
            <div className="journey__body relative aspect-[340/196] lg:aspect-[300/340]">
              <Shape geo={H_GEO} edges={{ left: i ? -1 : 0, right: last ? 0 : 1 }} fill={tone.fill} className="hidden lg:block" />
              <Shape geo={V_GEO} edges={{ top: i ? -1 : 0, bottom: last ? 0 : 1 }} fill={tone.fill} className="lg:hidden" />

              <div className="relative grid h-full grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] items-center gap-4 px-[7%] py-[8%] lg:grid-cols-1 lg:grid-rows-[auto_1fr_auto] lg:items-stretch lg:gap-0 lg:py-[10%] lg:pr-[9%] lg:pl-[18%]">
                <div className="flex h-full flex-col justify-between lg:contents">
                  <span className={`font-display text-[1.75rem] leading-none tracking-[-0.04em] tabular-nums lg:text-[2.25rem] ${tone.num}`}>{item.step}</span>
                  <div className="lg:order-3">
                    <h3 className={`font-display text-lg tracking-[-0.03em] sm:text-2xl ${tone.title}`}>{item.title}</h3>
                    <p className={`mt-1 text-sm leading-snug sm:text-[0.9375rem] sm:leading-6 ${tone.body}`}>{item.desc}</p>
                  </div>
                </div>
                <div className="flex items-center justify-center lg:order-2 lg:justify-start lg:py-4" aria-hidden="true">
                  <Vignette />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </motion.ol>
  );
};

export default JourneyPuzzle;
