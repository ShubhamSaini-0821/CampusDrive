import { useState } from 'react';
import { Upload, Download, Share2, RotateCcw, Trash2, UserPlus, Building2, Activity as ActivityIcon } from 'lucide-react';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { useActivity } from '../hooks/useWorkspaceData.js';
import { formatDate, timeAgo } from '../utils/format.js';

const KINDS = [
  { key: 'upload', label: 'File uploaded', icon: Upload, tone: 'bg-indigo-50 text-indigo-600' },
  { key: 'download', label: 'File downloaded', icon: Download, tone: 'bg-emerald-50 text-emerald-600' },
  { key: 'share', label: 'File shared', icon: Share2, tone: 'bg-sky-50 text-sky-600' },
  { key: 'restore', label: 'File restored', icon: RotateCcw, tone: 'bg-amber-50 text-amber-600' },
  { key: 'delete', label: 'File deleted', icon: Trash2, tone: 'bg-red-50 text-red-600' },
  { key: 'join', label: 'Member joined', icon: UserPlus, tone: 'bg-violet-50 text-violet-600' },
  { key: 'create', label: 'Workspace created', icon: Building2, tone: 'bg-slate-100 text-slate-600' },
];

const kindOf = (action) => {
  const a = action.toLowerCase();
  return KINDS.find((k) => a.includes(k.key)) || { key: 'other', label: action.replace(/[_-]/g, ' '), icon: ActivityIcon, tone: 'bg-slate-100 text-slate-600' };
};

export default function Activity() {
  const { items, loading, error, reload } = useActivity();
  const [filter, setFilter] = useState('all');

  const rows = items.map((a) => ({ ...a, kind: kindOf(a.action) }));
  const filters = ['all', ...new Set(rows.map((r) => r.kind.key))];
  const visible = filter === 'all' ? rows : rows.filter((r) => r.kind.key === filter);
  const filterLabel = (k) => (k === 'all' ? 'All' : KINDS.find((x) => x.key === k)?.label || 'Other');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Activity</h1>
        <p className="text-sm text-slate-500">Everything that happened in this workspace.</p>
      </div>

      <ErrorBanner message={error} onRetry={reload} />

      {filters.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${filter === f ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
              {filterLabel(f)}
            </button>
          ))}
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : visible.length === 0 ? (
          <EmptyState icon={ActivityIcon} title="No activity yet" description="Uploads, downloads, shares, restores and deletions will appear here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((r) => {
              const Icon = r.kind.icon;
              return (
                <li key={r.key} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${r.kind.tone}`}><Icon className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-navy-900">
                      {r.kind.label}
                      {r.version !== undefined && <span className="font-medium text-slate-500"> · version {r.version}</span>}
                    </p>
                    {r.fileName && <p className="truncate text-sm text-slate-600">{r.fileName}</p>}
                    {r.userId && <p className="truncate text-xs text-slate-400">by user {String(r.userId).slice(0, 8)}…</p>}
                  </div>
                  <div className="shrink-0 text-right text-xs text-slate-500">
                    <p>{formatDate(r.createdAt)}</p>
                    {timeAgo(r.createdAt) && <p className="text-slate-400">{timeAgo(r.createdAt)}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
