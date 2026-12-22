import { useState } from 'react';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api(signup ? '/signup' : '/login', Object.fromEntries(new FormData(e.target))));
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>{signup ? 'Create your account' : 'Log in to Social'}</h2>
      {signup && <input name="username" placeholder="Username" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={6} required />
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setSignup(!signup); setError(''); }}>
        {signup ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}
