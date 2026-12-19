import { FileText, Image, File } from 'lucide-react';
import { getExtension } from '../utils/format.js';

export default function FileIcon({ name, className = 'h-10 w-10' }) {
  const ext = getExtension(name);
  let Icon = File;
  let tone = 'bg-slate-100 text-slate-600';
  if (ext === 'pdf') { Icon = FileText; tone = 'bg-red-50 text-red-600'; }
  else if (ext === 'docx') { Icon = FileText; tone = 'bg-blue-50 text-blue-600'; }
  else if (['png', 'jpg', 'jpeg'].includes(ext)) { Icon = Image; tone = 'bg-emerald-50 text-emerald-600'; }
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl ${tone} ${className}`}>
      <Icon className="h-5 w-5" />
    </span>
  );
}
