import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage, getUsage, listFiles, getActivity, listVersions } from '../services/api.js';
import { normalizeActivity, normalizeFile, normalizeUsage, normalizeVersion, toList } from '../utils/normalize.js';

function useLoader(fetcher, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      setState({ data: await fetcher(), loading: false, error: null });
    } catch (err) {
      setState({ data: null, loading: false, error: getErrorMessage(err, 'Could not load data') });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}

export function useFiles() {
  const { user, tenant } = useAuth();
  const r = useLoader(async () => toList(await listFiles(tenant.id, user.id)).map(normalizeFile), [tenant?.id, user?.id]);
  return { files: r.data || [], loading: r.loading, error: r.error, reload: r.reload };
}

export function useUsage() {
  const { user, tenant } = useAuth();
  const r = useLoader(async () => normalizeUsage(await getUsage(tenant.id, user.id)), [tenant?.id, user?.id]);
  return { usage: r.data, loading: r.loading, error: r.error, reload: r.reload };
}

export function useActivity() {
  const { user, tenant } = useAuth();
  const r = useLoader(
    async () => toList(await getActivity(tenant.id, user.id)).map(normalizeActivity),
    [tenant?.id, user?.id]
  );
  return { items: r.data || [], loading: r.loading, error: r.error, reload: r.reload };
}

export function useVersions(fileId) {
  const { user, tenant } = useAuth();
  const r = useLoader(
    async () => toList(await listVersions(fileId, tenant.id, user.id)).map(normalizeVersion),
    [fileId, tenant?.id, user?.id]
  );
  return { versions: r.data || [], loading: r.loading, error: r.error, reload: r.reload };
}
