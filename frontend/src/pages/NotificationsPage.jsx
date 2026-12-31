import { Bell } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications.js';
import { dateLabel } from '../components/dateLabel.js';
import { Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';

export default function NotificationsPage() {
  const { data, error, loading, reload } = useNotifications();
  const items = Array.isArray(data) ? data : [];

  return <div className="space-y-5">
    <PageHeading title="Notifications" onRefresh={reload} busy={loading} />
    <section className="panel overflow-hidden">
      {error && <div className="p-4"><ErrorMessage message={error} /></div>}
      {loading && !data ? <Loading label="Loading notifications…" /> : items.length ?
        <div className="divide-y divide-slate-100">
          {items.map(notification => <div key={notification.id} className="flex items-start gap-4 p-5 sm:px-6">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Bell size={19} /></div>
            <div className="min-w-0 flex-1"><p className="whitespace-pre-wrap break-words text-sm leading-6">{notification.message}</p><time className="mt-1 block text-xs text-slate-400">{dateLabel(notification.createdAt)}</time></div>
          </div>)}
        </div> : !error && <Empty icon={Bell} title="You're all caught up" description="Updates from your network will appear here." />}
    </section>
  </div>;
}
