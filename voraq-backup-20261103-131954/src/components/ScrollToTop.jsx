import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// React Router keeps the previous page's scroll position on navigation, so a
// footer link (bottom of the page) opens the next page at its bottom too.
// Reset to the top whenever the route changes. Hash-only changes are left
// alone so in-page anchors (#section) still jump to their target.
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
