// Session-only profession filter row for BrowseJobs.
// "For You" defaults the feed to the user's SAVED professions; the per-chip
// selection is local component state only and NEVER writes back to the user's
// saved `professions` array. "All" clears the filter (general feed).
const ProfessionChips = ({
  professions = [],
  savedProfessions = [],
  active, // string[] | null — null means unfiltered/All
  isForYou,
  onChange,
}) => {
  const isActive = (name) => Array.isArray(active) && active.includes(name);

  const chipClass = (selected) =>
    selected ? 'tag-accent' : 'tag-outline';

  return (
    <div className="card mb-4" style={{ border: '1px solid var(--color-divider)' }}>
      <div className="hstack justify-between mb-3">
        <p className="eyebrow">Browse by profession</p>
        {isForYou && (
          <span className="tag tag-accent">★ Recommended for you</span>
        )}
      </div>
      <div className="hstack gap-2 overflow-x-auto" style={{ paddingBottom: 2 }}>
        {/* All — clears the session filter back to the general feed */}
        <button
          type="button"
          onClick={() => onChange(null)}
          className={`shrink-0 tag ${chipClass(active === null)}`}
          style={{ cursor: 'pointer' }}
        >
          All
        </button>

        {/* For You — only when the user has saved professions */}
        {savedProfessions.length > 0 && (
          <button
            type="button"
            onClick={() => onChange(savedProfessions)}
            className={`shrink-0 tag ${chipClass(isForYou)}`}
            style={{ cursor: 'pointer' }}
          >
            ★ For You
          </button>
        )}

        {professions.map(({ name, count }) => (
          <button
            key={name}
            type="button"
            onClick={() => onChange([name])}
            className={`shrink-0 tag ${chipClass(isActive(name))}`}
            style={{ cursor: 'pointer' }}
          >
            {name}
            <span style={{ opacity: 0.6 }}>{count}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProfessionChips;