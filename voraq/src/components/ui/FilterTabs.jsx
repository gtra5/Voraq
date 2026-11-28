import { useEffect, useRef, useState } from 'react';

// Underline filter tabs with counts, sitting on a hairline. Used wherever a
// list can be narrowed by state (applications, vacancies, jobs). When the
// strip overflows (phones), its trailing edge fades to show it scrolls and
// the active tab is kept in view.
const FilterTabs = ({ options, value, onChange, label, loading = false, className = '' }) => {
  const ref = useRef(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const check = () => setOverflowing(el.scrollWidth - el.scrollLeft - el.clientWidth > 4);
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { el.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [options.length]);

  useEffect(() => {
    // Scroll only the strip (never the page) so the active tab is visible.
    const el = ref.current;
    const tab = el?.querySelector('[aria-pressed="true"]');
    if (!el || !tab) return;
    const right = tab.offsetLeft + tab.offsetWidth - el.clientWidth + 24;
    if (tab.offsetLeft < el.scrollLeft) el.scrollLeft = tab.offsetLeft - 8;
    else if (right > el.scrollLeft) el.scrollLeft = right;
  }, [value]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={`relative -mx-1 flex gap-1 overflow-x-auto border-b border-line px-1 [scrollbar-width:none] ${overflowing ? '[mask-image:linear-gradient(to_right,#000_82%,transparent)]' : ''} ${className}`}
    >
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={`-mb-px shrink-0 border-b-2 px-2 pt-1 pb-3 text-[0.875rem] whitespace-nowrap transition-colors first:pl-0 ${
              on ? 'border-ink font-semibold text-ink' : 'border-transparent font-medium text-ink-3 hover:text-ink'
            }`}
          >
            {o.label}
            {o.count != null && <span className="ml-1.5 font-normal text-ink-3 tabular-nums">{loading ? '–' : o.count}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default FilterTabs;
