import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage, registerUser, loginUser } from '../services/api.js';
import { extractUser } from '../utils/normalize.js';
import { isEmail } from '../utils/format.js';

export default function Auth() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'login' ? 'login' : 'register';
  const { setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

const [form, setForm] = useState({ email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const switchMode = (m) => { setParams(m === 'login' ? { mode: 'login' } : {}); setErrors({}); setServerError(''); };

  const validate = () => {
  const e = {};

  if (!isEmail(form.email.trim())) {
    e.email = 'Enter a valid email address.';
  }

  if (!form.password) {
    e.password = 'Enter your password.';
  } else if (mode === 'register' && form.password.length < 6) {
    e.password = 'Use at least 6 characters.';
  }

  if (mode === 'register' && form.confirm !== form.password) {
    e.confirm = 'Passwords do not match.';
  }

  setErrors(e);
  return Object.keys(e).length === 0;
};

  
const submit = async (ev) => {
  ev.preventDefault();
  setServerError('');

  if (!validate()) return;

  setLoading(true);

  try {
    if (mode === 'register') {
      const data = await registerUser(form.email.trim(), form.password);
      const u = extractUser(data);

      if (!u.id) {
        setServerError('Registration succeeded, but the server did not return a user ID. Check the /api/register response.');
        return;
      }

      setUser({
        id: u.id,
        email: u.email || form.email.trim()
      });

      toast.success('Account created. Now set up your workspace.');
      navigate('/workspace');
    } else {
      const data = await loginUser(form.email.trim(), form.password);
      const u = extractUser(data);

      if (!u.id) {
        setServerError('Login succeeded, but the server did not return a user ID.');
        return;
      }

      const saved = setUser({
        id: u.id,
        email: u.email || form.email.trim()
      });

      toast.success('Login successful.');
      navigate(saved ? '/app' : '/workspace');
    }
  } catch (err) {
    setServerError(
      getErrorMessage(err, mode === 'register' ? 'Registration failed' : 'Login failed')
    );
  } finally {
    setLoading(false);
  }
};


  const field = ({ id, label, type = 'text', hint, ...rest }) => (
    <div key={id}>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} type={type} className={`input ${errors[id] ? 'border-red-400' : ''}`} value={form[id]} onChange={set(id)} aria-invalid={!!errors[id]} {...rest} />
      {errors[id] ? <p className="mt-1 text-xs font-medium text-red-600">{errors[id]}</p> : hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Logo />
      <div className="card mt-8 w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-semibold">
          {[['register', 'Create account'], ['login', 'Login']].map(([m, l]) => (
            <button key={m} type="button" onClick={() => switchMode(m)} className={`rounded-md py-2 transition ${mode === m ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-800'}`}>
              {l}
            </button>
          ))}
        </div>

        <h1 className="text-xl font-extrabold text-navy-900">{mode === 'register' ? 'Create your CampusDrive account' : 'Welcome back'}</h1>


        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          {field({
  id: 'email',
  label: 'Email',
  type: 'email',
  autoComplete: 'email',
  placeholder: 'you@college.edu'
})}

{field({
  id: 'password',
  label: 'Password',
  type: 'password',
  autoComplete: mode === 'login' ? 'current-password' : 'new-password',
  placeholder: mode === 'login' ? 'Enter your password' : 'At least 6 characters'
})}

{mode === 'register' && (
  field({
    id: 'confirm',
    label: 'Confirm password',
    type: 'password',
    autoComplete: 'new-password'
  })
)}

          {serverError && <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">{serverError}</div>}

          <Button type="submit" loading={loading} className="w-full" size="lg">
            {mode === 'register' ? 'Create account' : 'Continue'}
          </Button>
        </form>
      </div>
      <Link to="/" className="mt-6 text-sm font-semibold text-slate-500 hover:text-navy-800">Back to home</Link>
    </div>
  );
}
