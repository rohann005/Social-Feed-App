import { useState } from 'react';
import { api } from './api';

export const Avatar = ({ name }) => <span className="avatar">{name[0].toUpperCase()}</span>;

export default function PostCard({ post, user, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [liking, setLiking] = useState(false);
  const liked = post.likes.includes(user);

  // Optimistic update: the UI changes first, then syncs with the server
  async function like() {
    const previous = post.likes;
    setLiking(true);
    setError('');
    onChange(post._id, { likes: liked ? previous.filter((u) => u !== user) : [...previous, user] });
    try { onChange(post._id, await api(`/posts/${post._id}/like`, {})); }
    catch (e) { onChange(post._id, { likes: previous }); setError(e.message); }
    setLiking(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      onChange(post._id, await api(`/posts/${post._id}/comments`, { text }));
      setText('');
      setError('');
    } catch (err) { setError(err.message); }
  }

  return (
    <article className="card">
      <div className="row">
        <Avatar name={post.username} />
        <div><strong>{post.username}</strong><br /><small>{new Date(post.createdAt).toLocaleString()}</small></div>
      </div>
      {post.text && <p className="body">{post.text}</p>}
      {post.image && <img className="photo" src={post.image} alt={`Posted by ${post.username}`} loading="lazy" />}
      {post.likes.length > 0 && <small>Liked by {post.likes.slice(-3).join(', ')}{post.likes.length > 3 && ` and ${post.likes.length - 3} more`}</small>}
      <div className="row actions">
        <button className={liked ? 'link liked' : 'link'} aria-pressed={liked} disabled={liking} onClick={like}>{liked ? '♥' : '♡'} {post.likes.length} likes</button>
        <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>💬 {post.comments.length} comments</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {open && (
        <div>
          {post.comments.map((c) => <p key={c._id} className="comment"><strong>{c.username}</strong> {c.text}</p>)}
          <form className="row" onSubmit={comment}>
            <input aria-label="Comment" placeholder="Write a comment" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
            <button>Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
