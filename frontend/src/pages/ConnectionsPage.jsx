import { useEffect } from 'react';
import { Network } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext.jsx';
import { Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PersonCard from '../components/PersonCard.jsx';

export default function ConnectionsPage() {
  const { connections, loading, errors, refresh } = useNetwork();
  useEffect(() => { refresh(); }, [refresh]);

  return <div className="space-y-5">
    <PageHeading title="My connections" onRefresh={() => refresh()} busy={loading} />
    <section className="panel p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between"><h2 className="section-title">Your network</h2><span className="badge">{connections.length} connections</span></div>
      <ErrorMessage message={errors.connections} />
      {loading && !connections.length ? <Loading label="Loading connections…" /> : connections.length ?
        <div className="grid gap-3 sm:grid-cols-2">{connections.map(person => <PersonCard key={person.userId} person={person} mode="connection" />)}</div> :
        !errors.connections && <Empty icon={Network} title="No connections yet" description="Discover people and send your first request." to="/people" action="Discover people" />}
    </section>
  </div>;
}
