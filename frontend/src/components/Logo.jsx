import { Link } from 'react-router-dom';
import { Cloud } from 'lucide-react';

export default function Logo({ to = '/', dark = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
        <Cloud className="h-5 w-5" />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-navy-900'}`}>CampusDrive</span>
    </Link>
  );
}
