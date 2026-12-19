import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, History as HistoryIcon } from 'lucide-react';
import Button from '../components/Button.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import FileIcon from '../components/FileIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useVersions } from '../hooks/useWorkspaceData.js';
import { getErrorMessage, restoreVersion } from '../services/api.js';
import { formatBytes, formatDate } from '../utils/format.js';

export default function VersionHistory() {
  const { id } = useParams();
  const { state } = useLocation();
  const { user, tenant } = useAuth();
  const toast = useToast();
  const { versions, loading, error, reload } = useVersions(id);
  const [target, setTarget] = useState(null);
  const [restoring, setRestoring] = useState(false);

  const fileName = state?.name || 'File';
  const sorted = [...versions].sort((a, b) => Number(b.number) - Number(a.number));
  const hasFlag = sorted.some((v) => v.isCurrent !== undefined);
  const isCurrent = (v, i) => (hasFlag ? Boolean(v.isCurrent) : i === 0);

  const confirm = async () => {
    setRestoring(true);
    try {
      await restoreVersion(id, target.number, tenant.id, user.id);
      toast.success(`Restored version ${target.number}`);
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not restore this version'));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/app/files" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-800">
          <ArrowLeft className="h-4 w-4" /> Back to files
        </Link>
        <div className="flex items-center gap-3">
          {state?.name && <FileIcon name={fileName} />}
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold tracking-tight text-navy-900">Version history</h1>
            <p className="truncate text-sm text-slate-500">{fileName}</p>
          </div>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={reload} />

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : sorted.length === 0 ? (
          <EmptyState icon={HistoryIcon} title="No versions found" description="Versions appear here after a file is uploaded." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {sorted.map((v, i) => {
              const current = isCurrent(v, i);
              return (
                <li key={v.number ?? i} className={`flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5 ${current ? 'bg-indigo-50/60' : ''}`}>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold ${current ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    v{v.number ?? '?'}
                  </span>
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
                      Version {v.number ?? '—'}
                      {current && <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">Current</span>}
                    </p>
                    <p className="text-xs text-slate-500">{formatBytes(v.size)} · {formatDate(v.createdAt)}</p>
                  </div>
                  {!current && v.number !== undefined && (
                    <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => setTarget(v)}>Restore this version</Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!target}
        loading={restoring}
        title={`Restore version ${target?.number}?`}
        message={`Version ${target?.number} of "${fileName}" will become the current version. Other versions stay in the history.`}
        confirmLabel="Restore version"
        onConfirm={confirm}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
