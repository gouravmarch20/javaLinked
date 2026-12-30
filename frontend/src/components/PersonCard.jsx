import { useNetwork } from '../context/NetworkContext.jsx';
import { Avatar, ProfileLink } from './ui.jsx';
import ConnectionActions from './ConnectionActions.jsx';

export default function PersonCard({ person, mode = 'discover' }) {
  const { personFor } = useNetwork();
  const profile = personFor(person);

  return <div className="rounded-xl border border-slate-200 bg-white p-4">
    <div className="flex flex-wrap items-center gap-3">
      <Avatar person={profile} />
      <div className="min-w-0 flex-1">
        <ProfileLink person={profile} className="block break-words" />
        <p className="mt-0.5 break-words text-xs text-slate-500">{profile.headline || 'Member'}</p>
      </div>
      <ConnectionActions userId={person.userId} mode={mode} />
    </div>
  </div>;
}
