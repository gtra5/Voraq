import { useEffect, useRef, useState } from 'react';

// "Built for clarity": a feed of job listings rendered twice — once blurred and
// dim (the noise), once sharp but clipped to a lens. Voraq's mark is a
// magnifier, so the lens is the brand doing its job: it rests on the strong
// match and follows the pointer to bring any listing into focus.
const ROWS = [
  { role: 'Growth Marketer', company: 'Brightline', meta: 'Lagos · Full-time', tail: '$48k–$60k' },
  { role: 'Product Designer', company: 'Northwind', meta: 'Remote · Contract', tail: '$70k–$90k' },
  { role: 'Senior Frontend Engineer', company: 'Lumen Labs', meta: 'Remote · Full-time', tail: 'match', target: true },
  { role: 'Data Analyst', company: 'Harbor', meta: 'Nairobi · Hybrid', tail: '$52k–$64k' },
  { role: 'Customer Success Lead', company: 'Kite', meta: 'Accra · Full-time', tail: '$40k–$55k' },
  { role: 'Backend Engineer', company: 'Orbit', meta: 'Remote · Full-time', tail: '$85k–$110k' },
];

const Rows = ({ sharp = false, targetRef }) => (
  <ul className="flex flex-col gap-2.5 p-4 sm:p-5">
    {ROWS.map((r) => (
      <li
        key={r.role}
        ref={r.target ? targetRef : undefined}
        className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 ${
          r.target && sharp ? 'bg-white/[0.09] ring-1 ring-lime/50' : 'bg-white/[0.04]'
        }`}
      >
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${r.target && sharp ? 'bg-lime text-navy' : 'bg-white/10 text-white/80'}`}>
          {r.company[0]}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-semibold text-white">{r.role}</span>
          {r.target ? (
            <span className="mt-1 flex items-center gap-2">
              <span className="shrink-0 rounded-full bg-lime px-2 py-0.5 text-[0.6875rem] font-bold text-navy">Strong match</span>
              <span className="truncate text-[0.8125rem] text-white/55">{r.company}</span>
            </span>
          ) : (
            <span className="block truncate text-[0.8125rem] text-white/55">{r.company} · {r.meta}</span>
          )}
        </span>
        <span className="hidden shrink-0 text-[0.8125rem] text-white/55 tabular-nums sm:block">{r.target ? r.meta.split(' · ')[0] : r.tail}</span>
      </li>
    ))}
  </ul>
);

const ClarityLens = () => {
  const boxRef = useRef(null);
  const targetRef = useRef(null);
  const [rest, setRest] = useState({ x: '62%', y: '50%' });
  const [pos, setPos] = useState(null);

  // Resting spot: the strong match. Re-measured when the panel resizes.
  useEffect(() => {
    const box = boxRef.current;
    const target = targetRef.current;
    if (!box || !target) return undefined;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const t = target.getBoundingClientRect();
      setRest({ x: `${t.left - b.left + Math.min(t.width * 0.3, 150)}px`, y: `${t.top - b.top + t.height / 2}px` });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  const follow = (e) => {
    const b = boxRef.current.getBoundingClientRect();
    setPos({ x: `${e.clientX - b.left}px`, y: `${e.clientY - b.top}px` });
  };

  const at = pos || rest;

  return (
    <div
      ref={boxRef}
      className="clarity-lens relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] select-none"
      style={{ '--lx': at.x, '--ly': at.y }}
      onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={() => setPos(null)}
      aria-hidden="true"
    >
      {/* Noise */}
      <div className="blur-[2.5px] opacity-60 saturate-50">
        <Rows />
      </div>
      {/* Signal: the same feed, sharp, seen only through the lens */}
      <div className="clarity-lens__focus absolute inset-0">
        <Rows sharp targetRef={targetRef} />
      </div>
      {/* The lens itself — ring plus handle, after the Voraq mark */}
      <div className="clarity-lens__ring pointer-events-none absolute">
        <span className="absolute inset-0 rounded-full border-[3px] border-lime shadow-[0_18px_40px_-10px_rgb(0_0_0/0.55),inset_0_0_0_1px_rgb(255_255_255/0.1)]" />
        <span className="absolute top-[85%] left-[85%] h-3.5 w-12 origin-left -translate-y-1/2 rotate-45 rounded-full bg-lime" />
      </div>
    </div>
  );
};

export default ClarityLens;
