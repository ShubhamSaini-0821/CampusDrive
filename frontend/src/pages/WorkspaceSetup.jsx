import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, KeyRound, LogOut, PartyPopper } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Button from '../components/Button.jsx';
import CopyButton from '../components/CopyButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { createTenant, getErrorMessage, joinTenant, getTenant } from '../services/api.js';
import { extractTenant } from '../utils/normalize.js';

export default function WorkspaceSetup() {
  const { user, setTenant, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('create');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);
const [tenantId, setTenantId] = useState('');
  const create = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Enter a workspace name with at least 2 characters.');
    setLoading(true);
    try {
      const t = extractTenant(await createTenant(name.trim(), user.id));
      if (!t.id) return setError('The workspace was created, but the server did not return its ID, so the app cannot continue.');
      const tenant = { id: t.id, name: t.name || name.trim(), invite_code: t.invite_code };
      setTenant(tenant);
      setCreated(tenant);
      toast.success('Workspace created.');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create workspace'));
    } finally {
      setLoading(false);
    }
  };

  const join = async (e) => {
    e.preventDefault();
    setError('');
    if (!code.trim()) return setError('Enter the invitation code you were given.');
    setLoading(true);
    try {
      const t = extractTenant(await joinTenant(code.trim(), user.id));
      if (!t.id) return setError('Joined, but the server did not return a workspace ID, so the app cannot continue.');
      setTenant({ id: t.id, name: t.name || 'Joined workspace', invite_code: t.invite_code || code.trim() });
      toast.success('You joined the workspace.');
      navigate('/app');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not join workspace'));
    } finally {
      setLoading(false);
    }
  };
const reconnect = async (e) => {
  e.preventDefault();
  setError('');

  if (!tenantId.trim()) {
    return setError('Enter your existing workspace ID.');
  }

  setLoading(true);

  try {
    const data = await getTenant(tenantId.trim(), user.id);
    const t = extractTenant(data);

    if (!t.id) {
      return setError('Workspace not found or ID is missing.');
    }

    setTenant({
      id: t.id,
      name: t.name || 'My workspace',
      invite_code: t.invite_code
    });

    toast.success('Existing workspace reconnected.');
    navigate('/app');

  } catch (err) {
    setError(getErrorMessage(err, 'Could not reconnect workspace'));
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Logo />
      <div className="card mt-8 w-full max-w-lg p-6 sm:p-8">
        {created ? (
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><PartyPopper className="h-6 w-6" /></span>
            <h1 className="mt-4 text-xl font-extrabold text-navy-900">{created.name} is ready</h1>
            {created.invite_code ? (
              <>
                <p className="mt-2 text-sm text-slate-600">Share this invitation code with teammates so they can join.</p>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50 px-4 py-3">
                  <code className="break-all text-lg font-bold tracking-wider text-indigo-700">{created.invite_code}</code>
                  <CopyButton text={String(created.invite_code)} />
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-600">The server did not return an invitation code with this response.</p>
            )}
            <Button className="mt-6 w-full" size="lg" onClick={() => navigate('/app')}>Go to dashboard</Button>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-extrabold text-navy-900">Set up your workspace</h1>
            <p className="mt-1 text-sm text-slate-600">Create a space for your club or department, or join one you've been invited to.</p>

            <div className="mt-6 grid grid-cols-3 rounded-lg bg-slate-100 p-1 text-sm font-semibold">
              {[['create', 'Create', Building2], ['join', 'Join', KeyRound], ['reconnect', 'Reconnect', Building2]].map(([k, l, Icon]) => (
                <button key={k} type="button" onClick={() => { setTab(k); setError(''); }} className={`flex items-center justify-center gap-2 rounded-md py-2 transition ${tab === k ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-800'}`}>
                  <Icon className="h-4 w-4" />{l}
                </button>
              ))}
            </div>

           <form onSubmit={tab === 'create' ? create : tab === 'join' ? join : reconnect} className="mt-5 space-y-4" noValidate>
             {tab === 'create' ? (
  <div>
    <label htmlFor="ws-name" className="label">Workspace name</label>
    <input id="ws-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Robotics Club" />
  </div>
) : tab === 'join' ? (
  <div>
    <label htmlFor="ws-code" className="label">Invitation code</label>
    <input id="ws-code" className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste the code from your team" />
  </div>
) : (
  <div>
    <label htmlFor="ws-id" className="label">Existing workspace ID</label>
    <input id="ws-id" className="input" value={tenantId} onChange={(e) => setTenantId(e.target.value)} placeholder="Paste your workspace ID" />
  </div>
)}
              {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">{error}</div>}
              <Button type="submit" loading={loading} className="w-full" size="lg">{tab === 'create' ? 'Create workspace' : 'Join workspace'}</Button>
            </form>
          </>
        )}
      </div>
      <button onClick={() => { logout(); navigate('/'); }} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-800">
        <LogOut className="h-4 w-4" /> Log out ({user?.email})
      </button>
    </div>
  );
}
