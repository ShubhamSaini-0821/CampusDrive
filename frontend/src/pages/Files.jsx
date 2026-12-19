import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UploadCloud, Download, Share2, History, Trash2, FolderOpen, X } from 'lucide-react';
import Button from '../components/Button.jsx';
import FileIcon from '../components/FileIcon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ShareModal from '../components/ShareModal.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFiles, useUsage } from '../hooks/useWorkspaceData.js';
import { deleteFile, getErrorMessage, isQuotaError, shareFile, uploadFile } from '../services/api.js';
import { extractShareLink } from '../utils/normalize.js';
import { ACCEPT_ATTR, formatBytes, formatDate, validateUpload } from '../utils/format.js';

export default function Files() {
  const { user, tenant } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') || '').toLowerCase();

  const { files, loading, error, reload } = useFiles();
  const { usage, reload: reloadUsage } = useUsage();

  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null); // { name, percent }
  const [uploadError, setUploadError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [share, setShare] = useState(null); // { link, name }

  const pct = usage ? (usage.used / usage.limit) * 100 : 0;
  const visible = files.filter((f) => f.name.toLowerCase().includes(query));

  const refresh = () => { reload(); reloadUsage(); };

  const handleFiles = async (list) => {
    setUploadError('');
    let remaining = usage ? usage.limit - usage.used : Infinity;
    for (const file of Array.from(list)) {
      const invalid = validateUpload(file);
      if (invalid) { setUploadError(invalid); continue; }
      if (file.size > remaining) {
        setUploadError(`Not enough space for "${file.name}" (${formatBytes(file.size)}). Your workspace has ${formatBytes(Math.max(0, remaining))} left of its 15 MB quota. Delete a file or upload a smaller one.`);
        continue;
      }
      setProgress({ name: file.name, percent: 0 });
      try {
        await uploadFile(file, tenant.id, user.id, (percent) => setProgress({ name: file.name, percent }));
        remaining -= file.size;
        toast.success(`Uploaded ${file.name}`);
      } catch (err) {
        setUploadError(
          isQuotaError(err)
            ? `Upload rejected: your workspace has reached its 15 MB storage quota. ${getErrorMessage(err, '')}`.trim()
            : getErrorMessage(err, `Could not upload ${file.name}`)
        );
      }
    }
    setProgress(null);
    refresh();
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  const createLink = async (file) => {
    const data = await shareFile(file.id, tenant.id, user.id);
    const link = extractShareLink(data);
    if (!link) throw new Error('The server did not return a share link.');
    return link;
  };

  const onShare = async (file) => {
    setBusyId(file.id);
    try {
      setShare({ link: await createLink(file), name: file.name });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create a share link'));
    } finally {
      setBusyId(null);
    }
  };

  // The backend has no direct download route: a download goes through a temporary share link (/s/:token).
  const onDownload = async (file) => {
    setBusyId(file.id);
    try {
      const link = await createLink(file);
      const win = window.open(link, '_blank', 'noopener');
      if (!win) setShare({ link, name: file.name });
      else toast.info(`Downloading ${file.name}…`);
      setTimeout(reload, 1200);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not start the download'));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteFile(toDelete.id, tenant.id, user.id);
      toast.success(`Deleted ${toDelete.name}`);
      setToDelete(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the file'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">My Files</h1>
          <p className="text-sm text-slate-500">PDF, PNG, JPG and DOCX files up to the 15 MB workspace quota.</p>
        </div>
        <Button icon={UploadCloud} onClick={() => inputRef.current?.click()} loading={!!progress}>Upload file</Button>
      </div>

      <input ref={inputRef} type="file" multiple accept={ACCEPT_ATTR} className="hidden" onChange={(e) => { if (e.target.files.length) handleFiles(e.target.files); e.target.value = ''; }} />

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !progress && inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        tabIndex={0}
        role="button"
        aria-label="Upload files by dropping them here or pressing Enter"
        className={`cursor-pointer rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${dragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50'}`}
      >
        <UploadCloud className="mx-auto h-8 w-8 text-indigo-600" />
        {progress ? (
          <div className="mx-auto mt-3 max-w-xs">
            <p className="truncate text-sm font-semibold text-navy-900">Uploading {progress.name}</p>
            <div className="mt-2"><ProgressBar percent={progress.percent} label="Upload progress" /></div>
            <p className="mt-1 text-xs text-slate-500">{progress.percent}%</p>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm font-semibold text-navy-900">Drag files here, or click to browse</p>
            <p className="mt-1 text-xs text-slate-500">
              {usage ? `${formatBytes(Math.max(0, usage.limit - usage.used))} free of ${formatBytes(usage.limit)}` : 'PDF, PNG, JPG, DOCX'}
            </p>
          </>
        )}
      </div>

      {usage && (
        <div className="-mt-3"><ProgressBar percent={pct} label="Workspace storage used" /></div>
      )}

      {uploadError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          <span className="flex-1">{uploadError}</span>
          <button onClick={() => setUploadError('')} aria-label="Dismiss"><X className="h-4 w-4" /></button>
        </div>
      )}
      <ErrorBanner message={error} onRetry={reload} />

      {query && (
        <p className="text-sm text-slate-600">
          Showing results for <span className="font-semibold text-navy-900">"{params.get('q')}"</span>{' '}
          <button className="font-semibold text-indigo-600 hover:underline" onClick={() => setParams({})}>Clear</button>
        </p>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}</div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title={query ? 'No files match your search' : 'No files in this workspace yet'}
            description={query ? 'Try a different name.' : 'Drop a file above to upload it. Every re-upload is kept as a new version.'}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((f) => (
              <li key={f.id ?? f.name} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
                <FileIcon name={f.name} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate text-sm font-bold text-navy-900">{f.name}</p>
                  <p className="text-xs text-slate-500">{formatBytes(f.size)} · {formatDate(f.createdAt)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" icon={Download} disabled={busyId === f.id} onClick={() => onDownload(f)} aria-label={`Download ${f.name}`} title="Download"><span className="hidden md:inline">Download</span></Button>
                  <Button variant="ghost" size="sm" icon={Share2} disabled={busyId === f.id} onClick={() => onShare(f)} aria-label={`Share ${f.name}`} title="Share"><span className="hidden md:inline">Share</span></Button>
                  <Button variant="ghost" size="sm" icon={History} onClick={() => navigate(`/app/files/${f.id}/versions`, { state: { name: f.name } })} aria-label={`Version history for ${f.name}`} title="Version history"><span className="hidden md:inline">Versions</span></Button>
                  <Button variant="ghost" size="sm" icon={Trash2} className="!text-red-600 hover:!bg-red-50" onClick={() => setToDelete(f)} aria-label={`Delete ${f.name}`} title="Delete" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        danger
        loading={deleting}
        title="Delete this file?"
        message={`"${toDelete?.name}" will be removed from the workspace. This action is recorded in the activity log.`}
        confirmLabel="Delete file"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
      <ShareModal open={!!share} link={share?.link} fileName={share?.name} onClose={() => setShare(null)} />
    </div>
  );
}
