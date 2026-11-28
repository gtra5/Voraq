import { useEffect, useRef } from 'react';
import { motion, useAnimation, useReducedMotion } from 'framer-motion';

const RevealOnScroll = ({
  children,
  direction = 'up',
  delay = 0,
  className = '',
  threshold = 0.1
}) => {
  const controls = useAnimation();
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();

  const variants = {
    up:    { hidden: { opacity: 0, y: 30 },  visible: { opacity: 1, y: 0 } },
    down:  { hidden: { opacity: 0, y: -30 }, visible: { opacity: 1, y: 0 } },
    left:  { hidden: { opacity: 0, x: 30 },  visible: { opacity: 1, x: 0 } },
    right: { hidden: { opacity: 0, x: -30 }, visible: { opacity: 1, x: 0 } },
  };

  useEffect(() => {
    // If user prefers reduced motion, skip animation
    if (prefersReduced) { controls.start('visible'); return; }

    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) controls.start('visible'); },
      { threshold }
    );
    const el = ref.current;
    if (el) observer.observe(el);
    return () => { if (el) observer.unobserve(el); };
  }, [controls, threshold, prefersReduced]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? 'visible' : 'hidden'}
      animate={controls}
      variants={variants[direction]}
      transition={{ duration: prefersReduced ? 0 : 0.6, delay: prefersReduced ? 0 : delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default RevealOnScroll;