// Very small language guess for job descriptions (no dependency).
// Counts common stop-words; only reports a language when the signal is clear.
const WORDS = {
  German: ['und', 'der', 'die', 'das', 'mit', 'für', 'wir', 'ist', 'sie', 'du', 'deine', 'unsere', 'bei', 'von', 'zu'],
  French: ['et', 'le', 'la', 'les', 'des', 'pour', 'vous', 'nous', 'une', 'dans', 'est', 'avec'],
  Spanish: ['y', 'el', 'la', 'los', 'las', 'para', 'con', 'una', 'del', 'por', 'nuestro', 'experiencia'],
  English: ['the', 'and', 'for', 'with', 'you', 'our', 'will', 'are', 'to', 'of', 'in', 'a'],
};

export const detectLanguage = (text) => {
  if (!text || text.length < 80) return 'English';
  const tokens = text.toLowerCase().match(/[a-zäöüßéèàçñ]+/g) || [];
  if (tokens.length < 20) return 'English';
  const scores = Object.fromEntries(
    Object.entries(WORDS).map(([lang, list]) => {
      const set = new Set(list);
      return [lang, tokens.filter((t) => set.has(t)).length / tokens.length];
    }),
  );
  const [best, bestScore] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best !== 'English' && bestScore > scores.English * 1.5 && bestScore > 0.06 ? best : 'English';
};

export const translateUrl = (text) =>
  `https://translate.google.com/?sl=auto&tl=en&op=translate&text=${encodeURIComponent(text.slice(0, 4500))}`;
