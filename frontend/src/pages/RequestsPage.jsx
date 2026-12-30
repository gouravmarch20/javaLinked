import { useEffect } from 'react';
import { UserRoundPlus } from 'lucide-react';
import { useNetwork } from '../context/NetworkContext.jsx';
import { Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PersonCard from '../components/PersonCard.jsx';

function RequestList({ title, people, mode, error, loading, emptyTitle }) {
  return <section className="panel p-4 sm:p-6">
    <div className="mb-4 flex items-center justify-between"><h2 className="section-title">{title}</h2><span className="badge">{people.length}</span></div>
    <ErrorMessage message={error} />
    {loading && !people.length ? <Loading /> : people.length ?
      <div className="space-y-3">{people.map(person => <PersonCard key={person.userId} person={person} mode={mode} />)}</div> :
      !error && <Empty icon={UserRoundPlus} title={emptyTitle} />}
  </section>;
}

export default function RequestsPage() {
  const { incoming, outgoing, loading, errors, refresh } = useNetwork();
  useEffect(() => { refresh(); }, [refresh]);

  return <div className="space-y-5">
    <PageHeading title="Connection requests" description="Manage invitations from and to other members." onRefresh={() => refresh()} busy={loading} />
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <RequestList title="Received" people={incoming} mode="incoming" loading={loading} error={errors.incoming} emptyTitle="No incoming requests" />
      <RequestList title="Sent" people={outgoing} mode="outgoing" loading={loading} error={errors.outgoing} emptyTitle="No outgoing requests" />
    </div>
  </div>;
}
