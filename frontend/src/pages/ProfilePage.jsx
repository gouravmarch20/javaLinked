import { useState } from 'react';
import { Edit3, FileText, ImagePlus } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNetwork } from '../context/NetworkContext.jsx';
import { useProfile, useEditProfile } from '../hooks/useProfile.js';
import { useUserPosts } from '../hooks/usePosts.js';
import { Avatar, Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PostCard from '../components/PostCard.jsx';
import ConnectionActions from '../components/ConnectionActions.jsx';

function ProfileEditor({ profile, onSaved, onCancel }) {
  const [headline, setHeadline] = useState(profile.headline || '');
  const [about, setAbout] = useState(profile.about || '');
  const [picture, setPicture] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const action = useEditProfile(profile);

  async function save(event) {
    event.preventDefault();
    if (await action.saveProfile({ headline, about, picture, removePicture })) onSaved();
  }

  return <section className="panel p-5 sm:p-6">
    <h2 className="section-title mb-5">Edit profile</h2>
    <form className="space-y-5" onSubmit={save}>
      <ErrorMessage message={action.error} />
      <label className="field-label">Headline<input className="field" value={headline} onChange={e => setHeadline(e.target.value)} maxLength={120} placeholder="e.g. Full-stack developer" /></label>
      <label className="field-label">About<textarea className="field min-h-[120px] resize-y" value={about} onChange={e => setAbout(e.target.value)} maxLength={2000} placeholder="Tell your network about yourself" /></label>
      <label className="field-label"><span className="flex items-center gap-2"><ImagePlus size={17} /> Profile picture</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => { setPicture(e.target.files?.[0] || null); setRemovePicture(false); }} className="block w-full rounded-lg border border-slate-200 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700" /><span className="text-xs font-normal text-slate-500">JPG, PNG, WebP or GIF, up to 5 MB.</span></label>
      {profile.profilePictureUrl && <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={removePicture} onChange={e => { setRemovePicture(e.target.checked); if (e.target.checked) setPicture(null); }} /> Remove current picture</label>}
      <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onCancel} disabled={action.busy}>Cancel</button><button className="btn-primary" type="submit" disabled={action.busy}>{action.busy ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  </section>;
}

export default function ProfilePage() {
  const { userId } = useParams();
  // Key the detail page by the route so drafts from one profile cannot carry to another.
  return <ProfileDetail key={userId} userId={userId} />;
}

function ProfileDetail({ userId }) {
  const { user } = useAuth();
  const network = useNetwork();
  const own = userId === 'me' || Number(userId) === user.id;
  const requestedId = own ? user.id : Number(userId);
  const resource = useProfile(own ? null : requestedId);
  const profile = own ? user : resource.data;
  const posts = useUserPosts(profile?.id);
  const [editing, setEditing] = useState(false);
  const connectionMode = ['connections', 'incoming', 'outgoing', 'discover'].find(key => network[key].some(person => person.userId === requestedId));

  if (!profile) return <div className="panel p-5">
    <ErrorMessage message={resource.error} />{resource.loading && <Loading label="Loading profile…" />}
    {resource.error && <button type="button" className="btn-secondary mt-4" onClick={resource.reload}>Retry</button>}
  </div>;

  return <div className="mx-auto max-w-[900px] space-y-5">
    <PageHeading title={own ? 'My profile' : 'Member profile'} />
    <section className="panel overflow-hidden">
      <div className="h-32 bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 sm:h-44" />
      <div className="px-5 pb-6 sm:px-7">
        <div className="-mt-11 flex flex-wrap items-end justify-between gap-3">
          <div className="rounded-[28px] bg-white p-1.5"><Avatar person={profile} size="xl" /></div>
          {own ? <button type="button" className="btn-secondary" onClick={() => setEditing(value => !value)}><Edit3 size={16} /> Edit profile</button> : connectionMode && <ConnectionActions userId={requestedId} mode={connectionMode === 'connections' ? 'connection' : connectionMode} />}
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink">{profile.name}</h2>
        <p className="mt-1 text-sm text-slate-600">{profile.headline || 'Member'}</p>
      </div>
    </section>
    {editing && own && <ProfileEditor profile={profile} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />}
    <section className="panel p-5 sm:p-6">
      <h2 className="section-title mb-3">About</h2>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{profile.about || 'No bio yet.'}</p>
    </section>
    <section className="space-y-4">
      <h2 className="section-title">Posts by {own ? 'you' : profile.name}</h2>
      <ErrorMessage message={posts.error} />
      {posts.loading && !posts.data ? <div className="panel"><Loading label="Loading posts…" /></div> : posts.data?.length ?
        posts.data.map(post => <PostCard key={post.id} post={post} onChanged={posts.reload} refreshing={posts.loading} />) :
        !posts.error && <div className="panel"><Empty icon={FileText} title="No posts yet" /></div>}
    </section>
  </div>;
}
