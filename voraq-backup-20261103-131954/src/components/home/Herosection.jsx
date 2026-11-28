import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import HeroPuzzle from "../puzzle/HeroPuzzle";
import { buttonClasses } from "../ui/buttonStyles";

const EASE = [0.22, 1, 0.36, 1];

function HeroSearch() {
  const reduce = useReducedMotion();
  const [ctaActive, setCtaActive] = useState(false);
  const [touchSnapped, setTouchSnapped] = useState(false);

  // Touch screens have no hover, so the missing piece settles in on its own.
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return undefined;
    const t = setTimeout(() => setTouchSnapped(true), 1600);
    return () => clearTimeout(t);
  }, []);

  const rise = (delay, y = 24) => ({
    initial: { opacity: 0, y: reduce ? 0 : y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });

  const ctaHandlers = {
    onMouseEnter: () => setCtaActive(true),
    onMouseLeave: () => setCtaActive(false),
    onFocus: () => setCtaActive(true),
    onBlur: () => setCtaActive(false),
  };

  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-6 pt-10 pb-16 sm:px-8 md:pt-16 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-12">
        <div className="relative z-10 max-w-[40rem]">
          <motion.h1
            id="hero-title"
            {...rise(0.05, 30)}
            className="text-[2.125rem] leading-[0.98] tracking-[-0.04em] text-ink min-[380px]:text-[2.75rem] sm:text-[3.5rem] md:text-[4rem] xl:text-[4.5rem]"
          >
            Search less.
            <br />
            Get hired <span className="text-brand-ink">faster.</span>
          </motion.h1>

          <motion.p
            {...rise(0.2, 20)}
            className="mt-6 max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-2 sm:text-lg"
          >
            Browse thousands of opportunities across every field, matched to
            your skills, experience, and ambitions — not just your keywords.
          </motion.p>

          <motion.div {...rise(0.32, 20)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/auth/signup" {...ctaHandlers} className={buttonClasses({ size: "lg", className: "w-full sm:w-auto" })}>
              Get started
            </Link>
            <button
              type="button"
              onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" })}
              className={buttonClasses({ variant: "secondary", size: "lg", className: "w-full !bg-transparent hover:!bg-surface sm:w-auto" })}
            >
              See how it works <ArrowDown aria-hidden="true" />
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.2, ease: EASE }}
          className="mx-auto w-full max-w-[21rem] sm:max-w-[28rem] md:max-w-[32rem] lg:max-w-[34rem]"
        >
          <HeroPuzzle snapped={ctaActive || touchSnapped} className="block h-auto w-full" />
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSearch;
