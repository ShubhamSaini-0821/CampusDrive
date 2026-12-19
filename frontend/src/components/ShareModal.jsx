import { useEffect, useState } from 'react';
import { Clock, ExternalLink } from 'lucide-react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import CopyButton from './CopyButton.jsx';

const TTL_MS = 10 * 60 * 1000;

export default function ShareModal({ open, link, fileName, onClose }) {
  const [expiresAt, setExpiresAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!open) return;
    setExpiresAt(Date.now() + TTL_MS);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [open, link]);

  const left = Math.max(0, expiresAt - now);
  const mm = String(Math.floor(left / 60000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');

  return (
    <Modal open={open} onClose={onClose} title="Share link ready" footer={<Button variant="secondary" onClick={onClose}>Done</Button>}>
      <p className="text-sm text-slate-600">
        Anyone with this link can download <span className="font-semibold text-navy-800">{fileName}</span> for 10 minutes.
      </p>
      <div className="mt-4 flex gap-2">
        <input readOnly value={link || ''} className="input flex-1 text-xs" onFocus={(e) => e.target.select()} aria-label="Share link" />
        <CopyButton text={link || ''} size="md" />
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm">
        <span className="flex items-center gap-2 text-slate-600">
          <Clock className="h-4 w-4" />
          {left > 0 ? 'Link expires in' : 'Link has expired'}
        </span>
        {left > 0 && <span className="font-bold tabular-nums text-navy-900">{mm}:{ss}</span>}
      </div>
      <a href={link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
        <ExternalLink className="h-4 w-4" /> Open link in new tab
      </a>
    </Modal>
  );
}
