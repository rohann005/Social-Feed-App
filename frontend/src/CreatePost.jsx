import { useState } from 'react';
import { api, compress } from './api';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setImage(await compress(file)); setError(''); }
    catch { setError('Could not read that image. Try a JPG or PNG.'); }
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      onCreated(await api('/posts', { text, image }));
      setText('');
      setImage('');
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <section className="card">
      <h2>Create post</h2>
      <textarea aria-label="Post text" placeholder="What’s on your mind?" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
      {image && <><img className="photo" src={image} alt="Selected" /><button className="link" onClick={() => setImage('')}>Remove photo</button></>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row between">
        <label className="link">📷 Add photo<input type="file" accept="image/*" hidden onChange={pick} /></label>
        <button disabled={busy || (!text.trim() && !image)} onClick={submit}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </section>
  );
}
