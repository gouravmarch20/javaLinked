import { useState } from 'react';
import { ArrowRight, Network } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { ErrorMessage } from '../components/ui.jsx';

export default function AuthPage({ mode }) {
  const { token, authenticate } = useAuth();
  const signup = mode === 'signup';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { busy, error, run } = useAction();
  if (token) return <Navigate to="/feed" replace />;
  const change = key => e => setForm(previous => ({ ...previous, [key]: e.target.value }));

  function submit(event) {
    event.preventDefault();
    run(() => authenticate(mode, form));
  }

  return <main className="mx-auto flex min-h-screen max-w-[1080px] items-center justify-center px-4 py-8">
    <div className="grid w-full overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-card md:grid-cols-[1fr_1fr]">
      <section className="relative flex min-h-[240px] flex-col justify-between overflow-hidden bg-brand-900 p-8 text-white sm:p-12 md:min-h-[550px]">
        <span className="absolute -right-16 -top-20 size-60 rounded-full border border-white/10" />
        <span className="absolute -right-24 -top-28 size-80 rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3 text-xl font-bold"><span className="grid size-11 place-items-center rounded-xl bg-white/15"><Network size={25} /></span>Network Lab</div>
        <div className="relative mt-10 max-w-sm">
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Grow your professional circle.</h1>
          <p className="mt-4 leading-7 text-white/70">Share what you’re working on, meet people in your field and stay connected.</p>
        </div>

      </section>
      <section className="flex flex-col justify-center p-7 sm:p-12">
        <h2 className="text-3xl font-bold tracking-tight text-ink">{signup ? 'Create an account' : 'Welcome back'}</h2>
        <p className="mt-2 text-sm text-slate-500">{signup ? 'Join the community.' : 'Sign in to your account.'}</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <ErrorMessage message={error} />
          {signup && <label className="field-label">Name<input autoComplete="name" required maxLength={255} className="field" value={form.name} onChange={change('name')} /></label>}
          <label className="field-label">Email<input type="email" autoComplete="email" required className="field" value={form.email} onChange={change('email')} placeholder="you@example.com" /></label>
          <label className="field-label">Password<input type="password" required autoComplete={signup ? 'new-password' : 'current-password'} className="field" value={form.password} onChange={change('password')} /></label>
          <button type="submit" disabled={busy} className="btn-primary !w-full !py-3">{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}<ArrowRight size={18} /></button>
        </form>
        <p className="mt-7 text-center text-sm text-slate-500">{signup ? 'Already registered? ' : 'New here? '}<Link to={signup ? '/login' : '/signup'} className="font-semibold text-brand-700 hover:underline">{signup ? 'Sign in' : 'Create an account'}</Link></p>
      </section>
    </div>
  </main>;
}
