import { statusLabel } from '../../utils/statuses';

// The application path as five fitted segments, filled up to the current
// stage. A compact companion to StatusTracker for list rows.
const TRACK = ['pending', 'reviewed', 'shortlisted', 'interview', 'offered'];

const StageTrack = ({ status, className = '' }) => {
  const closed = status === 'rejected' || status === 'withdrawn';
  const index = status === 'hired' ? TRACK.length - 1 : TRACK.indexOf(status);
  const reached = closed ? -1 : index;
  const fill = status === 'offered' || status === 'hired' ? 'bg-success' : 'bg-brand';

  return (
    <span className={`flex gap-[3px] ${className}`} role="img" aria-label={`Stage: ${statusLabel(status)}`}>
      {TRACK.map((s, i) => (
        <span
          key={s}
          className={`h-1.5 flex-1 first:rounded-l-full last:rounded-r-full ${
            i <= reached ? fill : closed ? 'bg-line' : 'bg-line-strong/70'
          }`}
        />
      ))}
    </span>
  );
};

export default StageTrack;
