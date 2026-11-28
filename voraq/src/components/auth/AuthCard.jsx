import { motion } from 'framer-motion';
import Logo from '../ui/Logo';
import HeroPuzzle from '../puzzle/HeroPuzzle';
import ThemeToggle from '../ui/ThemeToggle';

// Full auth page: form column on paper, brand panel on ink (desktop only).
// On desktop the page is sized to the viewport: the logo overlays the column
// instead of pushing the form down, and the `short:` variant tightens rhythm
// on shorter screens so the form fits without scrolling. Phones scroll naturally.
const AuthCard = ({ title, subtitle, children, footer }) => (
  <div className="grid min-h-dvh bg-paper lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
    <div className="relative flex flex-col px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-0">
      <div className="flex items-center justify-between lg:absolute lg:top-6 lg:right-8 lg:left-12">
        <Logo />
        <ThemeToggle />
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-[28rem] flex-1 flex-col justify-center py-12 lg:py-24 short:pt-20 short:pb-10"
      >
        <h1 className="text-[1.75rem] leading-[1.15] tracking-[-0.02em] text-ink lg:text-[1.875rem]">{title}</h1>
        {subtitle && <p className="mt-3 text-[0.9375rem] text-ink-2 short:mt-2">{subtitle}</p>}
        <div className="mt-8 short:mt-5">{children}</div>
        {footer && <div className="mt-8 border-t border-line pt-6 text-center text-sm text-ink-2 short:mt-5 short:border-t-0 short:pt-0">{footer}</div>}
      </motion.main>
    </div>

    <aside className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-between lg:gap-8 lg:p-12 xl:p-16" aria-hidden="true">
      <p className="font-display text-[2.5rem] leading-[1] tracking-[-0.04em] xl:text-[3rem]">
        Search less.
        <br />
        <span className="text-lime">Get hired faster.</span>
      </p>
      {/* Out of flow so the illustration fills the remaining height instead of setting it. */}
      <div className="relative min-h-0 flex-1">
        <HeroPuzzle snapped className="on-navy absolute inset-0 m-auto h-full max-h-[30rem] w-full max-w-[30rem]" />
      </div>
    </aside>
  </div>
);

export default AuthCard;
