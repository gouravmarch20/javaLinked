import { useState } from 'react';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNetwork } from '../context/NetworkContext.jsx';
import { useComments } from '../hooks/useComments.js';
import { usePostLike } from '../hooks/usePosts.js';
import { dateLabel } from './dateLabel.js';
import { Avatar, ErrorMessage, Loading, ProfileLink } from './ui.jsx';

function CommentThread({ postId, onChanged }) {
  const { user } = useAuth();
  const { profileFor } = useNetwork();
  const { data, loading, error, action, submitComment } = useComments(postId);
  const [content, setContent] = useState('');


  async function submit(event) {
    event.preventDefault();
    if (!content.trim()) return;
    if (await submitComment(content)) {
      setContent('');
      onChanged();
    }
  }

  return <div className="space-y-3 border-t border-slate-100 bg-slate-50/60 p-4 sm:p-5">
    <ErrorMessage message={error || action.error} />
    {loading && !data ? <Loading label="Loading comments…" /> : data?.length ? data.map(comment => {
      const person = profileFor(comment.userId);
      return <div key={comment.id} className="flex items-start gap-3">
        <Avatar person={person} size="xs" />
        <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap items-baseline gap-x-2"><ProfileLink person={person} className="text-sm" /><span className="text-[11px] text-slate-400">{dateLabel(comment.createdAt)}</span></div>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{comment.content}</p>
        </div>
      </div>;
    }) : !error && <p className="muted py-2">No comments yet.</p>}
    <form className="flex items-start gap-2" onSubmit={submit}>
      <Avatar person={user} size="sm" />
      <input className="field min-w-0 flex-1 !py-2.5" required maxLength={1000} value={content} onChange={event => setContent(event.target.value)} placeholder="Write a comment" aria-label="Comment" />
      <button type="submit" className="btn-primary h-10" disabled={action.busy || !content.trim()} aria-label="Send comment"><Send size={16} /></button>
    </form>
  </div>;
}

export default function PostCard({ post, onChanged, refreshing = false }) {

  const { profileFor } = useNetwork();
  const person = profileFor(post.userId);
  const [showComments, setShowComments] = useState(false);
  const action = usePostLike(post);

  async function toggleLike() {
    if (await action.toggle()) onChanged();
  }

  return <article className="panel overflow-hidden">
    <div className="p-5 sm:p-6">
      <header className="flex items-center gap-3">
        <Avatar person={person} />
        <div className="min-w-0 flex-1">
          <ProfileLink person={person} />
          {person.headline && <p className="truncate text-xs text-slate-500">{person.headline}</p>}
          <time className="text-xs text-slate-400" dateTime={post.createdAt}>{dateLabel(post.createdAt)}</time>
        </div>
      </header>
      <p className="my-5 whitespace-pre-wrap break-words text-[15px] leading-7 text-slate-800">{post.content}</p>
      <ErrorMessage message={action.error} />
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm text-slate-500">
        <span>{post.likeCount || 0} {(post.likeCount || 0) === 1 ? 'like' : 'likes'}</span>
        <span>{post.commentCount || 0} {(post.commentCount || 0) === 1 ? 'comment' : 'comments'}</span>
      </div>
      <div className="mt-2 flex gap-2">
        <button onClick={toggleLike} type="button" aria-pressed={Boolean(post.likedByMe)} disabled={action.busy || refreshing}
          className={'btn-ghost flex-1 ' + (post.likedByMe ? '!bg-brand-50 !text-brand-700' : '')}>
          <Heart size={18} fill={post.likedByMe ? 'currentColor' : 'none'} /> {post.likedByMe ? 'Liked' : 'Like'}
        </button>
        <button onClick={() => setShowComments(value => !value)} aria-expanded={showComments} type="button" className="btn-ghost flex-1"><MessageCircle size={18} /> Comment</button>
      </div>
    </div>
    {showComments && <CommentThread postId={post.id} onChanged={onChanged} />}
  </article>;
}
