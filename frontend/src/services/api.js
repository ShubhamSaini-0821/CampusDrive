import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const http = axios.create({ baseURL: API_URL, timeout: 30000 });

/** Turn any Axios error into a readable message, using the backend's own text when it sends one. */
export function getErrorMessage(err, fallback = 'Something went wrong') {
  if (err?.response) {
    const d = err.response.data;
    if (typeof d === 'string' && d.trim() && d.length < 300 && !d.trim().startsWith('<')) return d;
    const msg = d?.error || d?.message || d?.details;
    if (msg) return typeof msg === 'string' ? msg : JSON.stringify(msg);
    return `${fallback} (HTTP ${err.response.status})`;
  }
  if (err?.request) {
    return 'Cannot reach the server. Check that the backend is running, VITE_API_URL is correct, and CORS is enabled.';
  }
  return err?.message || fallback;
}

export const isQuotaError = (err) => {
  const status = err?.response?.status;
  const text = JSON.stringify(err?.response?.data || '').toLowerCase();
  return status === 413 || /quota|storage limit|limit exceeded|exceed/.test(text);
};

// ---- Authentication ----
export const registerUser = (email, password) =>
  http.post('/api/register', { email, password }).then((r) => r.data);

export const loginUser = (email, password) =>
  http.post('/api/login', { email, password }).then((r) => r.data);
// ---- Tenants ----
export const getTenant = (tenantId, userId) =>
  http.get(`/api/tenants/${tenantId}`, {
    params: { user_id: userId }
  }).then((r) => r.data);
  
export const createTenant = (name, user_id) =>
  http.post('/api/tenants', { name, user_id }).then((r) => r.data);

export const joinTenant = (invite_code, user_id) =>
  http.post('/api/tenants/join', { invite_code, user_id }).then((r) => r.data);

export const getUsage = (tenantId, userId) =>
  http.get(`/api/tenants/${tenantId}/usage`, { params: { user_id: userId } }).then((r) => r.data);

export const getActivity = (tenantId, userId) =>
  http.get(`/api/tenants/${tenantId}/activity`, { params: { user_id: userId } }).then((r) => r.data);

// ---- Files ----
export const uploadFile = (file, tenant_id, user_id, onProgress) => {
  const form = new FormData();
  form.append('file', file);
  form.append('tenant_id', tenant_id);
  form.append('user_id', user_id);
  return http
    .post('/api/files', form, {
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded * 100) / e.total)),
      timeout: 120000,
    })
    .then((r) => r.data);
};

export const listFiles = (tenant_id, user_id) =>
  http.get('/api/files', { params: { tenant_id, user_id } }).then((r) => r.data);

export const deleteFile = (id, tenant_id, user_id) =>
  http.delete(`/api/files/${id}`, { params: { tenant_id, user_id } }).then((r) => r.data);

export const shareFile = (id, tenant_id, user_id) =>
  http.post(`/api/files/${id}/share`, { tenant_id, user_id }).then((r) => r.data);

// ---- Versions ----
export const listVersions = (id, tenant_id, user_id) =>
  http.get(`/api/files/${id}/versions`, { params: { tenant_id, user_id } }).then((r) => r.data);

export const restoreVersion = (id, version, tenant_id, user_id) =>
  http.post(`/api/files/${id}/restore/${version}`, { tenant_id, user_id }).then((r) => r.data);

// ---- Health ----
export const checkHealth = () => http.get('/health', { timeout: 6000 }).then((r) => r.data);
