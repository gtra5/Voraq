import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const useGsapReveal = (options = {}) => {
  const elementRef = useRef(null);
  const { 
    y = 30, 
    opacity = 0, 
    duration = 0.8, 
    delay = 0,
    scrollTrigger = true,
    threshold = 0.1
  } = options;

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const ctx = gsap.context(() => {
      const animationConfig = {
        y,
        opacity,
        duration,
        delay,
        ease: 'power3.out',
      };

      if (scrollTrigger) {
        animationConfig.scrollTrigger = {
          trigger: element,
          start: 'top bottom-=100',
          toggleActions: 'play none none reverse',
          threshold,
        };
      }

      gsap.from(element, animationConfig);
    }, element);

    return () => ctx.revert();
  }, [y, opacity, duration, delay, scrollTrigger, threshold]);

  return elementRef;
};

export default useGsapReveal;