// Shared button recipe so links (<Link>, <a>) can look like buttons without
// nesting a <button> inside an anchor.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none ' +
  'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:translate-y-px ' +
  'disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none';

const VARIANTS = {
  // Role-scoped: purple for job seekers, navy in the employer workspace.
  primary:
    'bg-[var(--action)] text-[var(--on-action)] hover:bg-[var(--action-strong)] shadow-[0_6px_16px_-8px_color-mix(in_srgb,var(--action)_70%,transparent)]',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-sunken',
  ghost: 'text-ink-2 hover:bg-sunken hover:text-ink',
  'brand-ghost': 'text-brand-ink hover:bg-brand-soft',
  'danger-ghost': 'text-danger hover:bg-danger-soft',
  danger: 'bg-[#c2372e] text-white hover:bg-[#a52c24]',
  lime: 'bg-lime text-navy hover:bg-lime-strong',
  // Navy in light mode, inverted in dark: the employer workspace's primary.
  ink: 'bg-ink text-paper hover:bg-ink/88',
  inverse: 'bg-white text-navy hover:bg-white/90',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm [&_svg]:size-4',
  md: 'h-11 px-5 text-[0.9375rem] [&_svg]:size-[1.125rem]',
  lg: 'h-12 px-7 text-base [&_svg]:size-5',
};

export const buttonClasses = ({ variant = 'primary', size = 'md', className = '' } = {}) =>
  [BASE, VARIANTS[variant] || VARIANTS.primary, SIZES[size] || SIZES.md, className].filter(Boolean).join(' ');
