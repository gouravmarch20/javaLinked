import { useEffect, useState } from 'react';
import { Search, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNetwork } from '../context/NetworkContext.jsx';
import { Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PaginatedList from '../components/PaginatedList.jsx';
import PersonCard from '../components/PersonCard.jsx';

export default function PeoplePage() {
  const { discover, loading, errors, refresh, connections, incoming, personFor } = useNetwork();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const results = query ? discover.filter(person => {
    const { name, headline } = personFor(person);
    return [name, headline].some(value => value?.toLowerCase().includes(query));
  }) : discover;

  useEffect(() => { refresh(); }, [refresh]);

  return <div className="space-y-5">
    <PageHeading title="Discover people" description="Find people to add to your professional circle." onRefresh={() => refresh()} busy={loading} />
    <div className="grid gap-3 sm:grid-cols-2">
      <Link to="/connections" className="panel flex items-center justify-between p-4 hover:border-brand-500"><span className="text-sm font-medium text-slate-600">Your connections</span><span className="text-2xl font-bold text-brand-700">{connections.length}</span></Link>
      <Link to="/requests" className="panel flex items-center justify-between p-4 hover:border-brand-500"><span className="text-sm font-medium text-slate-600">Incoming requests</span><span className="text-2xl font-bold text-brand-700">{incoming.length}</span></Link>
    </div>
    <section className="panel p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2"><h2 className="section-title">People you can connect with</h2><span className="badge" aria-live="polite">{results.length} {results.length === 1 ? 'person' : 'people'}</span></div>
      <label className="relative mb-4 block">
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="search" className="field pl-10" aria-label="Search by name or headline"
          placeholder="Search by name or headline" value={search} onChange={event => setSearch(event.target.value)} />
      </label>
      <ErrorMessage message={errors.discover} />
      {loading && !discover.length ? <Loading label="Loading people…" /> :
        <PaginatedList label="Discover people" items={results} resetKey={query} itemKey={person => person.userId} className="grid gap-3 sm:grid-cols-2"
          renderItem={person => <PersonCard person={person} />}
          empty={!errors.discover && (query
            ? <Empty icon={Search} title="No matching people" description="Try another name or headline." />
            : <Empty icon={UsersRound} title="No suggestions right now" description="Check back when more people have joined." />)} />}
    </section>
  </div>;
}
