/**
 * Job matching helpers.
 * Computes a match percentage between a job and a job seeker's skills and
 * job title, weighting verified (assessed) skills more heavily — a
 * merit-based factor.
 */

const normalize = (s) => (s || '').toString().toLowerCase().trim();

// Words that are too generic to mean anything in a title comparison —
// ignored so "Senior Frontend Developer" isn't penalized against "Frontend
// Engineer" just for not sharing "senior"/"engineer" vs "developer".
const TITLE_STOPWORDS = new Set([
  'senior', 'junior', 'lead', 'principal', 'staff', 'i', 'ii', 'iii', 'iv',
  'sr', 'jr', 'the', 'a', 'an', 'and', 'of', 'for', 'to', 'in', 'at',
]);

const titleWords = (title) =>
  normalize(title)
    .split(/[^a-z0-9+#]+/)
    .filter((w) => w.length > 1 && !TITLE_STOPWORDS.has(w));

/**
 * Word-overlap similarity between two titles/headlines, 0-1.
 * Deliberately simple — no stemming or synonyms, so "Engineer" and
 * "Developer" count as different words. It's a lightweight supporting
 * signal, not a substitute for real language-aware matching.
 * @returns {number|null} 0-1, or null if either title has no usable words
 */
const titleSimilarity = (titleA, titleB) => {
  const wordsA = new Set(titleWords(titleA));
  const wordsB = new Set(titleWords(titleB));
  if (wordsA.size === 0 || wordsB.size === 0) return null;
  let shared = 0;
  wordsA.forEach((w) => { if (wordsB.has(w)) shared += 1; });
  const union = new Set([...wordsA, ...wordsB]).size;
  return union > 0 ? shared / union : null;
};

/**
 * Compute a match score (0-100) between a job and a candidate, blending two
 * signals when both are available:
 *  - Skills overlap (the stronger signal): the candidate's self-reported
 *    profile.skills, with profile.verifiedSkills (passed assessments)
 *    counting double, compared against the job's skills/tags.
 *  - Title similarity (a supporting signal): word overlap between the
 *    candidate's stated profile.headline and the job's own title.
 * When only one signal has data for this job, the score is that signal
 * alone. When neither does, there's nothing honest to report.
 *
 * @param {object} job - job with `skills`, optional `tags`, and `title`
 * @param {object} user - authenticated user (jobseeker)
 * @returns {number|null} a 0-100 score, or null if unmatchable
 */
export const computeMatchScore = (job, user) => {
  if (!job || !user || user.role !== 'jobseeker') return null;

  const profileSkills = new Set((user.profile?.skills || []).map(normalize).filter(Boolean));
  const verifiedSkills = new Set(
    (user.profile?.verifiedSkills || [])
      .filter((v) => v && v.passed)
      .map((v) => normalize(v.skill))
      .filter(Boolean)
  );

  const jobSkills = [...(job.skills || []), ...(job.tags || [])]
    .map(normalize)
    .filter(Boolean);

  let skillScore = null;
  if (jobSkills.length > 0) {
    let earned = 0;
    let total = 0;
    for (const skill of jobSkills) {
      total += 2; // each required skill max-weight is 2
      if (verifiedSkills.has(skill)) {
        earned += 2; // verified match — double weight
      } else if (profileSkills.has(skill)) {
        earned += 1; // self-reported match
      }
    }
    skillScore = (earned / total) * 100;
  }

  const titleSim = titleSimilarity(user.profile?.headline, job.title);
  const titleScore = titleSim == null ? null : titleSim * 100;

  if (skillScore === null && titleScore === null) return null;

  // Skills are the stronger, more structured signal when present; title
  // similarity supports it. When a job has no skills/tags data at all
  // (common for some external listings), title similarity carries the
  // score on its own rather than the job being unscorable.
  const blended = skillScore !== null && titleScore !== null
    ? skillScore * 0.75 + titleScore * 0.25
    : (skillScore !== null ? skillScore : titleScore);

  return Math.round(blended);
};