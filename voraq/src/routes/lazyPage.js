import { lazy } from 'react';

const RELOAD_KEY = 'voraq-chunk-reload';

/**
 * Like React.lazy, for a page that is only downloaded when someone opens it.
 *
 * After you deploy a new version, a tab that was already open still asks for page files that no
 * longer exist, and the page fails to load. In that case reload ONCE to pick up the new version
 * (the flag stops it from reloading in a loop if something else is wrong).
 */
export const lazyPage = (importer) =>
  lazy(() =>
    importer()
      .then((module) => {
        try { sessionStorage.removeItem(RELOAD_KEY); } catch { /* storage unavailable: nothing to clear */ }
        return module;
      })
      .catch((error) => {
        let alreadyTried = true;
        try {
          alreadyTried = sessionStorage.getItem(RELOAD_KEY) === '1';
          if (!alreadyTried) sessionStorage.setItem(RELOAD_KEY, '1');
        } catch { /* storage unavailable: just show the error */ }

        if (!alreadyTried) {
          window.location.reload();
          return new Promise(() => {}); // wait for the reload
        }
        throw error;
      }),
  );

/**
 * Starts downloading pages the visitor will probably open next, when the browser is idle,
 * so the click feels instant. Skipped when the visitor has turned on "data saver".
 */
export const prefetchPages = (...importers) => {
  if (typeof navigator !== 'undefined' && navigator.connection?.saveData) return;
  const run = () => importers.forEach((load) => load().catch(() => {}));
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2000);
};
