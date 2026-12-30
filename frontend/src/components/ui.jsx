import { AlertCircle, ArrowRight, CheckCircle2, LoaderCircle, RefreshCw, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Avatar({ person, size = 'md' }) {
  const dimensions = {
    xs: 'size-8 rounded-lg text-xs', sm: 'size-10 rounded-xl text-sm', md: 'size-12 rounded-xl text-base',
    lg: 'size-16 rounded-2xl text-xl', xl: 'size-24 rounded-3xl text-3xl'
  };
  let image = '';
  try {
    const url = new URL(person?.profilePictureUrl);
    if (url.protocol === 'https:' && !url.username && !url.password) image = url.href;
  } catch { /* use initials for absent/invalid URLs */ }
  const initials = (person?.name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || '?';
  return <span className={'inline-grid shrink-0 place-items-center overflow-hidden bg-brand-100 font-bold text-brand-700 ' + (dimensions[size] || dimensions.md)}>
    {image ? <img alt="" src={image} className="size-full object-cover" referrerPolicy="no-referrer" /> : initials}
  </span>;
}

export function ProfileLink({ person, children, className = '' }) {
  return <Link to={'/profile/' + person.id} className={'font-semibold text-ink hover:underline ' + className}>{children || person.name}</Link>;
}

export function dateLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export function ErrorMessage({ message }) {
  if (!message) return null;
  return <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><AlertCircle size={16} className="mt-0.5 shrink-0" /> <span className="break-words">{message}</span></div>;
}

export function SuccessMessage({ message, onDismiss }) {
  if (!message) return null;
  return <div role="status" className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm font-medium text-brand-700">
    <CheckCircle2 size={18} className="shrink-0" /><span className="flex-1">{message}</span>{onDismiss && <button type="button" onClick={onDismiss} aria-label="Dismiss message"><X size={17} /></button>}
  </div>;
}

export function Loading({ label = 'Loading…' }) {
  return <div role="status" className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500"><LoaderCircle size={18} className="animate-spin text-brand-600" />{label}</div>;
}

export function Empty({ icon: Icon, title, description, to, action }) {
  return <div className="flex flex-col items-center px-5 py-10 text-center">
    {Icon && <span className="mb-3 rounded-2xl bg-brand-50 p-3 text-brand-600"><Icon size={24} /></span>}
    <h3 className="font-semibold text-ink">{title}</h3>
    {description && <p className="mt-1 max-w-xs text-sm text-slate-500">{description}</p>}
    {to && <Link className="btn-secondary mt-4" to={to}>{action}<ArrowRight size={14} /></Link>}
  </div>;
}

export function PageHeading({ title, description, onRefresh, busy }) {
  return <div className="flex flex-wrap items-center justify-between gap-3">
    <div><h1 className="page-title">{title}</h1>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
    {onRefresh && <button type="button" className="btn-secondary" disabled={busy} onClick={onRefresh}><RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> Refresh</button>}
  </div>;
}
