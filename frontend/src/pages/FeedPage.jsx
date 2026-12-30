import { useState } from 'react';
import { ArrowRight, FileText, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNetwork } from '../context/NetworkContext.jsx';
import { usePosts, useCreatePost } from '../hooks/usePosts.js';

import { Avatar, Empty, ErrorMessage, Loading, PageHeading } from '../components/ui.jsx';
import PaginatedList from '../components/PaginatedList.jsx';
import PostCard from '../components/PostCard.jsx';
import PersonCard from '../components/PersonCard.jsx';

function Composer({ onPublished }) {
  const { user } = useAuth();
  const { setNotice } = useNetwork();
  const [content, setContent] = useState('');
  const action = useCreatePost();

  async function submit(event) {
    event.preventDefault();
    if (!content.trim()) return;
    if (await action.publish(content)) {
      setContent('');
      setNotice('Post published.');
      onPublished();
    }
  }

  return <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
    <div className="flex items-start gap-3">
      <Avatar person={user} />
      <div className="min-w-0 flex-1">
        <label htmlFor="post-content" className="mb-2 block font-semibold text-ink">Share an update</label>
        <textarea id="post-content" className="field min-h-[104px] resize-y" required maxLength={255} placeholder="What are you working on?" value={content} onChange={event => setContent(event.target.value)} />
      </div>
    </div>
    <ErrorMessage message={action.error} />
    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
      <span className="text-xs text-slate-400">{content.length}/255 characters</span>
      <button type="submit" className="btn-primary" disabled={action.busy || !content.trim()}>{action.busy ? 'Publishing…' : 'Publish post'}</button>
    </div>
  </form>;
}

function Suggestions() {
  const { discover, errors, loading } = useNetwork();
  return <section className="panel p-4">
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="section-title">Discover people</h2>
      <Link to="/people" className="text-sm font-semibold text-brand-700 hover:underline" aria-label="See all people"><ArrowRight size={19} /></Link>
    </div>
    <ErrorMessage message={errors.discover} />
    {loading && !discover.length ? <Loading label="Finding people…" /> :
      <PaginatedList label="Suggested people" items={discover} itemKey={person => person.userId} className="space-y-2"
        renderItem={person => <PersonCard person={person} />}
        empty={!errors.discover && <Empty icon={UsersRound} title="No suggestions yet" description="New people will appear here." />} />}
    <Link to="/people" className="btn-secondary mt-4 w-full">Explore your network <ArrowRight size={15} /></Link>
  </section>;
}

export default function FeedPage() {
  const { data, loading, error, reload } = usePosts();
  const [resetKey, setResetKey] = useState(0);
  const posts = Array.isArray(data) ? data : [];

  return <div className="space-y-5">
    <PageHeading title="Activity feed" description="Updates from your professional community." onRefresh={reload} busy={loading} />
    <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section className="min-w-0 space-y-5">
        <Composer onPublished={() => { setResetKey(value => value + 1); reload(); }} />
        <ErrorMessage message={error} />
        {loading && !data ? <div className="panel"><Loading label="Loading the feed…" /></div> :
          <PaginatedList label="Posts" items={posts} resetKey={resetKey} className="space-y-4"
            renderItem={post => <PostCard post={post} onChanged={reload} refreshing={loading} />}
            empty={!error && <div className="panel"><Empty icon={FileText} title="No posts yet" description="Share your first update to get the conversation started." /></div>} />}
      </section>
      <aside className="min-w-0 space-y-5"><Suggestions /></aside>
    </div>
  </div>;
}
