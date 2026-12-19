import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-5xl font-extrabold text-indigo-600">404</p>
      <h1 className="text-xl font-bold text-navy-900">This page doesn't exist</h1>
      <p className="text-sm text-slate-500">The link may be broken or the page may have moved.</p>
      <Link to="/"><Button>Back to home</Button></Link>
    </div>
  );
}
