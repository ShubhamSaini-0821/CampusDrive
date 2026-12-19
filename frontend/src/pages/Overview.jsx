import { Link } from 'react-router-dom';
import { Files as FilesIcon, HardDrive, Database, Percent, ArrowRight, FolderOpen, Server } from 'lucide-react';
import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import FileIcon from '../components/FileIcon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFiles, useUsage } from '../hooks/useWorkspaceData.js';
import { checkHealth } from '../services/api.js';
import { formatBytes, timeAgo, formatDate } from '../utils/format.js';

export default function Overview() {
  const { tenant } = useAuth();
  const { files, loading: fl, error: fe, reload: rf } = useFiles();
  const { usage, loading: ul, error: ue, reload: ru } = useUsage();
  const [health, setHealth] = useState('checking');

  useEffect(() => {
    checkHealth().then(() => setHealth('online')).catch(() => setHealth('offline'));
  }, []);

  const used = usage?.used ?? 0;
  const limit = usage?.limit ?? 0;
  const pct = limit ? (used / limit) * 100 : 0;
  const recent = [...files].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">{tenant?.name || 'Workspace'}</h1>
          <p className="text-sm text-slate-500">Overview of your workspace storage and recent files.</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${health === 'online' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : health === 'offline' ? 'border-red-200 bg-red-50 text-red-700' : 'border-slate-200 bg-white text-slate-500'}`}>
          <Server className="h-3.5 w-3.5" />
          {health === 'online' ? 'Backend online' : health === 'offline' ? 'Backend unreachable' : 'Checking backend…'}
        </span>
      </div>

      <ErrorBanner message={ue} onRetry={ru} />
      <ErrorBanner message={fe} onRetry={rf} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FilesIcon} label="Total files" value={files.length} loading={fl} />
        <StatCard icon={HardDrive} label="Storage used" value={formatBytes(used)} loading={ul} />
        <StatCard icon={Database} label="Available storage" value={formatBytes(Math.max(0, limit - used))} loading={ul} hint={`of ${formatBytes(limit)} quota`} />
        <StatCard icon={Percent} label="Usage" value={`${pct.toFixed(1)}%`} loading={ul} />
      </div>

      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-bold text-navy-900">Workspace storage</span>
          <span className="text-slate-500">{formatBytes(used)} of {formatBytes(limit)}</span>
        </div>
        <ProgressBar percent={pct} label="Storage used" />
        {pct >= 90 && <p className="mt-2 text-xs font-semibold text-red-600">You're almost out of space. Delete files you no longer need before uploading more.</p>}
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-navy-900">Recent files</h2>
          <Link to="/app/files" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {fl ? (
          <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}</div>
        ) : recent.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No files yet" description="Upload your first PDF, image or document to get started." action={<Link to="/app/files"><Button>Upload a file</Button></Link>} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((f) => (
              <li key={f.id ?? f.name} className="flex items-center gap-3 px-5 py-3">
                <FileIcon name={f.name} className="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">{f.name}</p>
                  <p className="text-xs text-slate-500" title={formatDate(f.createdAt)}>{formatBytes(f.size)} {timeAgo(f.createdAt) && `· ${timeAgo(f.createdAt)}`}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
