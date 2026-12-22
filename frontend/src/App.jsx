import { useEffect, useState } from 'react';
import { api } from './api';
import Auth from './Auth.jsx';
import CreatePost from './CreatePost.jsx';
import PostCard, { Avatar } from './PostCard.jsx';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username'));
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(before) {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/posts${before ? `?before=${before}` : ''}`);
      setPosts((old) => (before ? [...old, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
    } catch (e) { setError(e.message); }
    setLoading(false);
  }
  useEffect(() => { if (user) load(); }, [user]);

  const login = ({ token, username }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    setUser(username);
  };
  const logout = () => { localStorage.clear(); setUser(null); setPosts([]); };
  // Functional update so simultaneous likes/comments don't overwrite each other
  const update = (id, change) => setPosts((old) => old.map((p) => (p._id === id ? { ...p, ...change } : p)));

  if (!user) return <Auth onLogin={login} />;
  return (
    <>
      <header>
        <h1>Social</h1>
        <div><Avatar name={user} /><button className="ghost" onClick={logout}>Log out</button></div>
      </header>
      <main>
        <CreatePost onCreated={(p) => setPosts((old) => [p, ...old])} />
        {posts.map((p) => <PostCard key={p._id} post={p} user={user} onChange={update} />)}
        {error && <p className="error" role="alert">{error} <button className="link" onClick={() => load()}>Retry</button></p>}
        {loading && <p className="muted">Loading posts…</p>}
        {!loading && !error && !posts.length && <p className="muted">No posts yet. Write the first one above.</p>}
        {hasMore && !loading && <button className="wide" onClick={() => load(posts.at(-1)._id)}>Load more</button>}
      </main>
    </>
  );
}
