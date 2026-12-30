import { Bell, ChevronRight, House, LogOut, Network, UserRound, UserRoundPlus, UsersRound } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNetwork } from '../context/NetworkContext.jsx';
import { Avatar, SuccessMessage } from './ui.jsx';

function Brand() {
  return <Link to="/feed" className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-ink">
    <span className="grid size-10 place-items-center rounded-xl bg-brand-700 text-white"><Network size={23} strokeWidth={2.3} /></span>
    Network Lab
  </Link>;
}

const navigation = [
  { to: '/feed', label: 'Activity feed', icon: House },
  { to: '/people', label: 'Discover people', icon: UsersRound },
  { to: '/connections', label: 'Connections', icon: Network },
  { to: '/requests', label: 'Requests', icon: UserRoundPlus },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile/me', label: 'My profile', icon: UserRound }
];

function Navigation({ incomingCount, connectionCount }) {
  return <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
    {navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) =>
      'flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ' +
      (isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink')}>
      <Icon size={19} strokeWidth={1.8} className="shrink-0" />
      <span className="whitespace-nowrap lg:flex-1">{label}</span>
      {to === '/requests' && incomingCount > 0 && <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">{incomingCount}</span>}
      {to === '/connections' && <span className="hidden text-xs font-medium text-slate-400 lg:block">{connectionCount}</span>}
    </NavLink>)}
  </nav>;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { incoming, connections, notice, setNotice } = useNetwork();

  return <div className="min-h-screen">
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[66px] max-w-[1480px] items-center justify-between gap-3 px-4 sm:px-7">
        <Brand />
        <div className="flex items-center gap-3 md:gap-5">
          <Link to="/notifications" aria-label="Notifications" className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-brand-50"><Bell size={20} /></Link>
          <Link to="/profile/me" className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-brand-50">
            <Avatar person={user} size="xs" /><span className="hidden max-w-[140px] truncate text-sm font-semibold text-ink sm:block">{user.name}</span>
          </Link>
          <button type="button" aria-label="Sign out" title="Sign out" className="btn-ghost !px-2" onClick={logout}><LogOut size={18} /><span className="hidden sm:inline">Sign out</span></button>
        </div>
      </div>
    </header>
    <div className="mx-auto grid max-w-[1480px] gap-5 px-4 py-5 sm:px-7 lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-7 lg:py-7">
      <aside className="lg:sticky lg:top-[94px] lg:self-start">
        <div className="panel p-2.5 lg:p-3">
          <Navigation incomingCount={incoming.length} connectionCount={connections.length} />
        </div>
        <section className="panel mt-4 hidden overflow-hidden lg:block">
          <div className="h-16 bg-gradient-to-r from-brand-900 via-brand-700 to-brand-500" />
          <div className="px-4 pb-4">
            <div className="-mt-7 mb-3"><Avatar person={user} size="lg" /></div>
            <Link to="/profile/me" className="block break-words font-bold text-ink hover:underline">{user.name}</Link>
            <p className="mt-1 break-words text-xs leading-5 text-slate-500">{user.headline || 'Member'}</p>
            <div className="my-4 border-t border-slate-100" />
            <Link to="/connections" className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600 hover:text-brand-700"><span>Connections</span><strong className="text-brand-700">{connections.length}</strong></Link>
            <Link to="/profile/me" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">View profile <ChevronRight size={15} /></Link>
          </div>
        </section>
      </aside>
      <main className="min-w-0">
        {notice && <div className="mb-4"><SuccessMessage message={notice} onDismiss={() => setNotice('')} /></div>}
        <Outlet />
      </main>
    </div>
  </div>;
}
