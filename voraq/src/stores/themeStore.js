import { create } from 'zustand';

// Single source of truth for the colour theme.
// - The saved choice lives under one key, read before first paint by the inline
//   script in index.html (so the two must agree on STORAGE_KEY).
// - With no saved choice, the system preference is used and nothing is stored,
//   so the app keeps following the OS until the user picks a theme.
const STORAGE_KEY = 'voraq-theme';

const readStored = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null; // storage unavailable (private mode, etc.)
  }
};

const systemTheme = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const applyTheme = (theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  // Keep the browser UI (mobile address bar) on the chosen canvas colour.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#111214' : '#f6f5f2'));
};

const initialTheme = readStored() || systemTheme();
applyTheme(initialTheme);

export const useThemeStore = create((set, get) => ({
  theme: initialTheme,

  setTheme: (theme) => {
    applyTheme(theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* non-critical */ }
    set({ theme });
  },

  toggleTheme: () => get().setTheme(get().theme === 'dark' ? 'light' : 'dark'),
}));

// Follow OS changes until the user has made an explicit choice.
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (readStored()) return;
    const theme = e.matches ? 'dark' : 'light';
    applyTheme(theme);
    useThemeStore.setState({ theme });
  });
}
