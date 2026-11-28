import { useEffect } from 'react';

/**
 * Lightweight per-route SEO helper. Sets <title> and the meta description
 * on mount and whenever props change. No runtime dependencies; plain DOM
 * updates, the same way a <title> would behave.
 *
 * @param {string} [props.title] Full document title. App-brand suffix is
 *   appended automatically when not already present.
 * @param {string} [props.description] Meta description string.
 */
const Seo = ({ title, description }) => {
  useEffect(() => {
    const appName = 'Voraq';

    if (title) {
      const fullTitle = title.toLowerCase().includes(appName.toLowerCase())
        ? title
        : `${title} | ${appName}`;
      document.title = fullTitle;
    }

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);

  return null;
};

export default Seo;
