import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { Spinner } from './AccountLayout.jsx';

/** Set a new password, after opening the reset link from the email. */
export default function AccountPassword() {
  const { live, user, loading, updatePassword } = useAuth();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!live) return <Navigate to="/login" replace />;
  if (loading) return <Spinner />;
  if (!user) {
    return (
      <section className="section login-section"><div className="container"><div className="form-card login-card op-narrow">
        <h2>Link expired</h2>
        <p>This reset link has expired or was already used. <Link className="text-link" to="/login">Request a new one</Link>.</p>
      </div></div></section>
    );
  }

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 8) { setError('Use at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('The two passwords do not match.'); return; }
    setBusy(true); setError('');
    const { error: err } = await updatePassword(form.password);
    setBusy(false);
    if (err) setError(err.message); else setDone(true);
  }

  return (
    <section className="section login-section"><div className="container"><div className="form-card login-card op-narrow">
      {done ? (
        <>
          <h2>Password changed</h2>
          <Link className="btn btn-primary btn-pill btn-lg" to="/account">Go to my account</Link>
        </>
      ) : (
        <form className="login-form" onSubmit={submit} noValidate>
          <h2>Choose a new password</h2>
          <label className="field"><span>New password</span><input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <label className="field"><span>Confirm new password</span><input type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /></label>
          {error && <p className="field-err" role="alert">{error}</p>}
          <button className="btn btn-primary btn-pill btn-lg" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
        </form>
      )}
    </div></div></section>
  );
}
