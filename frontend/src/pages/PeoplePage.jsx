import { useEffect } from 'react';
import { UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNetwork } from '../context/NetworkContext.jsx';
import { Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PaginatedList from '../components/PaginatedList.jsx';
import PersonCard from '../components/PersonCard.jsx';

export default function PeoplePage() {
  const { discover, loading, errors, refresh, connections, incoming } = useNetwork();
  useEffect(() => { refresh(); }, [refresh]);

  return <div className="space-y-5">
    <PageHeading title="Discover people" description="Find people to add to your professional circle." onRefresh={() => refresh()} busy={loading} />
    <div className="grid gap-3 sm:grid-cols-2">
      <Link to="/connections" className="panel flex items-center justify-between p-4 hover:border-brand-500"><span className="text-sm font-medium text-slate-600">Your connections</span><span className="text-2xl font-bold text-brand-700">{connections.length}</span></Link>
      <Link to="/requests" className="panel flex items-center justify-between p-4 hover:border-brand-500"><span className="text-sm font-medium text-slate-600">Incoming requests</span><span className="text-2xl font-bold text-brand-700">{incoming.length}</span></Link>
    </div>
    <section className="panel p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2"><h2 className="section-title">People you can connect with</h2><span className="badge">{discover.length} people</span></div>
      <ErrorMessage message={errors.discover} />
      {loading && !discover.length ? <Loading label="Loading people…" /> :
        <PaginatedList label="Discover people" items={discover} itemKey={person => person.userId} className="grid gap-3 sm:grid-cols-2"
          renderItem={person => <PersonCard person={person} />}
          empty={!errors.discover && <Empty icon={UsersRound} title="No suggestions right now" description="Check back when more people have joined." />} />}
    </section>
  </div>;
}
