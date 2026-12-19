import { API_URL } from '../services/api.js';
import { MAX_TENANT_BYTES } from './format.js';

/**
 * The backend's exact response shapes are not documented, so these helpers read
 * the most likely field names and return undefined when a field isn't present.
 * The UI shows "—" for anything missing instead of inventing a value.
 */
const pick = (obj, keys) => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return undefined;
};

export function toList(data, keys = ['files', 'versions', 'logs', 'activity', 'activities', 'data', 'items', 'rows']) {
  if (Array.isArray(data)) return data;
  for (const k of keys) if (Array.isArray(data?.[k])) return data[k];
  return [];
}

export function extractUser(data) {
  const u = data?.user || data?.data?.user || data?.data || data;
  return { id: pick(u, ['id', 'user_id']) ?? pick(data, ['user_id', 'id']), email: pick(u, ['email']) };
}

export function extractTenant(data) {
  const t = data?.tenant || data?.data?.tenant || data?.data || data;
  return {
    id: pick(t, ['id', 'tenant_id']) ?? pick(data, ['tenant_id']),
    name: pick(t, ['name', 'tenant_name']),
    invite_code: pick(t, ['invite_code', 'inviteCode', 'code']) ?? pick(data, ['invite_code']),
  };
}

export function normalizeFile(f) {
  return {
    id: pick(f, ['id', 'file_id']),
    name: pick(f, ['name', 'file_name', 'filename', 'original_name', 'original_filename']) || 'Untitled file',
    size: pick(f, ['size', 'file_size', 'size_bytes', 'bytes']),
    createdAt: pick(f, ['created_at', 'uploaded_at', 'updated_at']),
    version: pick(f, ['current_version', 'version']),
  };
}

export function normalizeVersion(v) {
  return {
    number: pick(v, ['version', 'version_number', 'number', 'version_no']),
    size: pick(v, ['size', 'file_size', 'size_bytes', 'bytes']),
    createdAt: pick(v, ['created_at', 'uploaded_at']),
    isCurrent: pick(v, ['is_current', 'current', 'is_latest', 'latest']),
  };
}

export function normalizeActivity(a, i) {
  const details = typeof a?.details === 'object' && a.details ? a.details : {};
  return {
    key: pick(a, ['id']) ?? i,
    action: String(pick(a, ['action', 'event', 'type', 'activity', 'event_type']) ?? 'activity'),
    fileName: pick(a, ['file_name', 'filename']) ?? pick(details, ['file_name', 'filename', 'name']),
    userId: pick(a, ['user_id', 'actor']),
    version: pick(a, ['version']) ?? pick(details, ['version']),
    createdAt: pick(a, ['created_at', 'timestamp', 'time']),
  };
}

export function normalizeUsage(data) {
  const u = data?.usage && typeof data.usage === 'object' ? data.usage : data;
  const used = Number(pick(u, ['used', 'used_bytes', 'storage_used', 'total_size', 'total_used', 'bytes_used', 'usage']));
  const limit = Number(pick(u, ['limit', 'limit_bytes', 'quota', 'quota_bytes', 'max', 'storage_limit', 'max_bytes']));
  const fileCount = pick(u, ['file_count', 'files', 'total_files']);
  return {
    used: Number.isFinite(used) ? used : 0,
    hasUsed: Number.isFinite(used),
    limit: Number.isFinite(limit) && limit > 0 ? limit : MAX_TENANT_BYTES,
    fileCount: typeof fileCount === 'number' ? fileCount : undefined,
  };
}

export function extractShareLink(data) {
  const url = pick(data, ['url', 'link', 'share_url', 'shareUrl', 'share_link', 'shareLink']);
  if (typeof url === 'string' && url) {
    if (/^https?:\/\//i.test(url)) return url;
    return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  const token = pick(data, ['token', 'share_token']);
  return token ? `${API_URL}/s/${token}` : null;
}
