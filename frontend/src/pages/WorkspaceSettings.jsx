import { useNavigate } from 'react-router-dom';
import { Users, Info, ArrowLeftRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import Button from '../components/Button.jsx';
import CopyButton from '../components/CopyButton.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useUsage } from '../hooks/useWorkspaceData.js';
import { API_URL, checkHealth } from '../services/api.js';
import { formatBytes } from '../utils/format.js';

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center sm:gap-6">
      <dt className="text-sm font-semibold text-slate-500 sm:w-48">{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-semibold text-navy-900">{children}</dd>
    </div>
  );
}

export default function WorkspaceSettings() {
  const { tenant, user, leaveWorkspace } = useAuth();
  const { usage } = useUsage();
  const navigate = useNavigate();
  const [health, setHealth] = useState('checking');

  useEffect(() => {
    checkHealth().then(() => setHealth('online')).catch(() => setHealth('offline'));
  }, []);

  const pct = usage ? (usage.used / usage.limit) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Workspace settings</h1>
        <p className="text-sm text-slate-500">Details about this workspace and your connection to the backend.</p>
      </div>

      <section className="card px-5">
        <dl>
          <Row label="Workspace name">{tenant?.name || '—'}</Row>
          <Row label="Your user ID"><span className="break-all font-mono text-xs">{String(user?.id)}</span><CopyButton text={String(user?.id)} /></Row>
          <Row label="Workspace ID"><span className="truncate font-mono text-xs">{tenant?.id}</span><CopyButton text={String(tenant?.id)} /></Row>
          <Row label="Invitation code">
            {tenant?.invite_code ? (
              <>
                <code className="rounded bg-indigo-50 px-2 py-1 font-bold tracking-wider text-indigo-700">{tenant.invite_code}</code>
                <CopyButton text={String(tenant.invite_code)} />
              </>
            ) : (
              <span className="font-medium text-slate-500">Not returned by the backend for this workspace</span>
            )}
          </Row>
        </dl>
      </section>

      <section className="card p-5">
        <h2 className="font-bold text-navy-900">Storage quota</h2>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-slate-500">Used</span>
          <span className="font-semibold text-navy-900">{usage ? `${formatBytes(usage.used)} of ${formatBytes(usage.limit)}` : '—'}</span>
        </div>
        <div className="mt-2"><ProgressBar percent={pct} label="Storage used" /></div>
        <p className="mt-3 text-xs text-slate-500">Each workspace has a 15 MB quota. Uploads that would exceed it are rejected.</p>
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold text-navy-900"><Users className="h-5 w-5 text-indigo-600" /> Members</h2>
        <div className="mt-3 flex gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>The backend does not provide an API for listing members, so none are shown here. Share the invitation code to add teammates. You are signed in as <span className="font-semibold text-navy-800">{user?.email || 'this user'}</span>.</p>
        </div>
      </section>

      <section className="card px-5">
        <dl>
          <Row label="Backend URL"><span className="truncate font-mono text-xs">{API_URL}</span></Row>
          <Row label="Backend status">
            <span className={health === 'online' ? 'text-emerald-600' : health === 'offline' ? 'text-red-600' : 'text-slate-500'}>
              {health === 'online' ? 'Online' : health === 'offline' ? 'Unreachable' : 'Checking…'}
            </span>
          </Row>
        </dl>
      </section>

      <Button variant="secondary" icon={ArrowLeftRight} onClick={() => { leaveWorkspace(); navigate('/workspace'); }}>
        Switch workspace
      </Button>
    </div>
  );
}
