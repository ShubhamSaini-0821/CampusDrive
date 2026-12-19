import { Link } from 'react-router-dom';
import { Building2, KeyRound, UploadCloud, History, Share2, Gauge, ScrollText, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  { icon: Building2, title: 'A workspace for every group', text: 'Each club or department gets its own isolated space. Files never mix between workspaces.' },
  { icon: History, title: 'Version history', text: 'Every upload is kept as a version. Roll back to an earlier one when a file gets overwritten.' },
  { icon: Share2, title: 'Links that expire', text: 'Share a file with a link that stops working after 10 minutes.' },
  { icon: Gauge, title: 'Clear storage limits', text: 'See how much of your 15 MB workspace quota is used before you upload.' },
  { icon: ScrollText, title: 'Activity log', text: 'Uploads, downloads, shares, restores and deletions are recorded for the whole workspace.' },
  { icon: ShieldCheck, title: 'Restricted file types', text: 'Only PDF, PNG, JPG and DOCX files are accepted, so shared folders stay tidy.' },
];

const STEPS = [
  { icon: Building2, title: 'Create or join a workspace', text: 'Start one for your club, or join with an invitation code from a teammate.' },
  { icon: UploadCloud, title: 'Upload your files', text: 'Drag in notes, posters and reports. Re-upload to create a new version.' },
  { icon: Share2, title: 'Share and track', text: 'Send a temporary link, then check the activity log to see what happened.' },
];

export default function Landing() {
  const { user, tenant } = useAuth();
  const dest = user ? (tenant ? '/app' : '/workspace') : '/auth';

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            <a href="#features" className="hidden px-3 text-sm font-semibold text-slate-600 hover:text-navy-900 sm:block">Features</a>
            <a href="#how" className="hidden px-3 text-sm font-semibold text-slate-600 hover:text-navy-900 sm:block">How it works</a>
            <Link to="/auth?mode=login"><Button variant="ghost" size="sm">Login</Button></Link>
            <Link to={dest}><Button size="sm">{user ? 'Open dashboard' : 'Get started'}</Button></Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-900 sm:text-5xl">
            Your Campus Files. Securely Connected.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
            CampusDrive gives every club and department a shared, versioned file space. Upload once, keep every revision, and share with links that expire on their own.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={dest}><Button size="lg">Get started</Button></Link>
            <Link to="/auth?mode=login"><Button size="lg" variant="secondary">Login</Button></Link>
          </div>
        </div>

        <div className="relative" aria-hidden="true">
          <div className="absolute -inset-4 rounded-3xl bg-indigo-50" />
          <div className="card relative p-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
              <span className="ml-3 text-xs font-semibold text-slate-400">Your workspace</span>
            </div>
            {[
              ['Annual report.pdf', 'Version history', 'bg-red-50 text-red-600'],
              ['Fest poster.png', 'Shared link, 10 min', 'bg-emerald-50 text-emerald-600'],
              ['Meeting minutes.docx', 'Restored an earlier version', 'bg-blue-50 text-blue-600'],
            ].map(([n, s, tone]) => (
              <div key={n} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><UploadCloud className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-bold text-navy-900">{n}</p>
                  <p className="text-xs text-slate-500">{s}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-slate-100 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="max-w-xl text-3xl font-extrabold tracking-tight text-navy-900">Everything a student group needs to keep files in order</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6">
                <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Icon className="h-5 w-5" /></span>
                <h3 className="font-bold text-navy-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy-900">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative pl-14">
                <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-extrabold text-white">{i + 1}</span>
                <h3 className="flex items-center gap-2 font-bold text-navy-900"><Icon className="h-4 w-4 text-indigo-600" />{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap items-center gap-3 rounded-2xl bg-navy-900 p-6 sm:p-8">
            <KeyRound className="h-6 w-6 text-indigo-300" />
            <p className="flex-1 text-lg font-bold text-white">Have an invitation code? Create an account and join your team's workspace.</p>
            <Link to={dest}><Button variant="secondary">Get started</Button></Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:flex-row sm:px-6">
          <Logo />
          <p>&copy; {new Date().getFullYear()} CampusDrive. Built for college clubs and departments.</p>
        </div>
      </footer>
    </div>
  );
}
