/**
 * Skills Store
 * Fetches the skills taxonomy from the backend once per session and caches it
 * in memory. All components that need the skills list read from here — no
 * component ever calls getSkills() directly.
 *
 * Usage:
 *   const skills = useSkillsStore((s) => s.skills);
 *   const load   = useSkillsStore((s) => s.load);
 *   useEffect(() => { load(); }, [load]);
 */

import { create } from 'zustand';
import { getSkills } from '../services/jobService';

export const useSkillsStore = create((set, get) => ({
  skills: [],       // string[] — flat sorted list
  loading: false,
  loaded: false,    // true once successfully fetched, prevents duplicate calls
  error: null,

  load: async () => {
    // Only fetch once — subsequent calls are no-ops
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const list = await getSkills();
      set({ skills: list, loaded: true, loading: false });
    } catch {
      set({ loading: false, error: 'Failed to load skills list.' });
    }
  },
}));
