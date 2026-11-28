import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { FaXTwitter, FaInstagram } from 'react-icons/fa6';
import { PiTelegramLogoLight } from 'react-icons/pi';
import ThemeToggle from '../ui/ThemeToggle';
import Logo from '../ui/Logo';
import { buttonClasses } from '../ui/buttonStyles';

// Scroll distance (px) after which the nav switches to its compact/pill state.
const SHRINK_THRESHOLD = 40;

const Socials = ({ className = '' }) => (
  <div className={`flex items-center text-ink-3 ${className}`} aria-hidden="true">
    <FaXTwitter />
    <FaInstagram />
    <PiTelegramLogoLight />
  </div>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > SHRINK_THRESHOLD;
    setScrolled((prev) => (prev === next ? prev : next));
    if (next) setMobileOpen(false);
  });

  const closeMobile = () => setMobileOpen(false);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 flex w-full justify-center px-3 pt-3 sm:px-6"
    >
      <motion.nav
        aria-label="Main"
        animate={{
          maxWidth: scrolled ? 680 : 1232,
          paddingLeft: scrolled ? 14 : 20,
          paddingRight: scrolled ? 10 : 20,
          paddingTop: scrolled ? 8 : 12,
          paddingBottom: scrolled ? 8 : 12,
          borderRadius: scrolled ? 999 : 20,
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className={`relative flex w-full items-center justify-between transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled || mobileOpen
            ? 'border border-line bg-surface/90 shadow-[0_8px_24px_-12px_rgb(18_32_59/0.25)] backdrop-blur-md'
            : 'border border-transparent bg-transparent'
        }`}
      >
        <Logo compact={scrolled} onClick={closeMobile} className="shrink-0" />

        <div className="flex items-center gap-1 md:gap-2">
          <Socials className="mr-3 hidden gap-4 md:flex" />
          {/* The one theme control for public pages — same element at every width. */}
          <ThemeToggle />
          <Link to="/auth/signin" className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'max-md:!hidden' })}>Sign in</Link>
          <Link to="/auth/signup" className={buttonClasses({ size: 'sm', className: 'max-md:!hidden' })}>Get started</Link>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-sunken md:hidden"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-x-0 top-full mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-elevated p-3 shadow-[var(--shadow-pop)] md:hidden"
            >
              <Link to="/auth/signup" onClick={closeMobile} className={buttonClasses({ className: 'w-full' })}>Get started</Link>
              <Link to="/auth/signin" onClick={closeMobile} className={buttonClasses({ variant: 'secondary', className: 'w-full' })}>Sign in</Link>
              <Socials className="justify-center gap-6 pt-2 pb-1 text-lg" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
  );
};

export default Navbar;
