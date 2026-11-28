import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import Button from '../ui/Button';
import { unlockResume } from '../../services/billingService';
import { openFileLink } from '../../utils/openFile';
import { useToast } from '../../hooks/useToast';

// View / download an applicant's résumé. The first time, this uses one of the plan's monthly
// résumé unlocks (opening the same résumé again is free), so the server decides if it's allowed.
const ResumeActions = ({ applicationId, name = 'applicant', className = '' }) => {
  const { toast } = useToast();
  const [busy, setBusy] = useState(null); // 'view' | 'download'

  const run = (download) => async () => {
    setBusy(download ? 'download' : 'view');
    try {
      await openFileLink(async () => (await unlockResume(applicationId, { download })).resumeUrl, { download });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not open the résumé. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button variant="secondary" size="sm" onClick={run(false)} loading={busy === 'view'} disabled={!!busy} aria-label={`View résumé for ${name}`}>
        {busy !== 'view' && <FileText aria-hidden="true" />} Résumé
      </Button>
      <Button variant="secondary" size="sm" onClick={run(true)} loading={busy === 'download'} disabled={!!busy} aria-label={`Download résumé for ${name}`}>
        {busy !== 'download' && <Download aria-hidden="true" />}
        <span className="sr-only">Download</span>
      </Button>
    </div>
  );
};

export default ResumeActions;
