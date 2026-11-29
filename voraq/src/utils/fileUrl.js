/**
 * Avatars and logos are saved with the full address of the server that stored them, for example
 * http://localhost:5000/api/files/avatars/abc.png when the photo was uploaded during local testing.
 * Once the site is live, that address no longer works (the browser also blocks it as "mixed content"),
 * so show every image from the CURRENT API server instead. Only the part before /api/files/ is swapped;
 * links to other sites are left alone.
 */
const API_ORIGIN = (() => {
  try { return new URL(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').origin; } catch { return ''; }
})();

export const resolveFileUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const i = url.indexOf('/api/files/');
  return i === -1 ? url : `${API_ORIGIN}${url.slice(i)}`;
};
