import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Feedback } from './components.jsx';
import { request } from './client.js';

export function RecoverySettings() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function generate(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const result = await request('/auth/recovery-code', {
        method: 'POST', body: Object.fromEntries(new FormData(form))
      });
      setCode(result.code);
      form.reset();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <>
    <div className="page-title"><div><h1>Account security</h1>
      <p>Save a single-use recovery code so you can reset your password if you forget it.</p></div></div>
    <form className="panel form form-limit" onSubmit={generate}>
      <label>Current password<input type="password" name="password" autoComplete="current-password" required maxLength={128}/></label>
      <button className="button" disabled={busy}>{busy ? 'Generating…' : 'Generate recovery code'}</button>
      <Feedback text={error}/>
    </form>
    {code && <section className="panel form form-limit" aria-live="polite">
      <label>Recovery code<input readOnly value={code} onFocus={event => event.currentTarget.select()}/></label>
      <p>Store this code in a safe place. It replaces any previous code and is shown only here.</p>
    </section>}
  </>;
}

export function ResetPassword({ onReset }) {
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function reset(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('/auth/reset-password', {
        method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget))
      });
      setComplete(true);
      onReset();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <section className="wrap page narrow login-page">
    <h1>Reset password</h1>
    <p className="lede">Use the recovery code saved from Account security.</p>
    {complete ? <section className="panel form"><Feedback kind="success" text="Password updated. Sign in with your new password."/>
      <Link to="/login">Staff sign in</Link></section> :
      <form className="panel form" onSubmit={reset}>
        <label>Email address<input type="email" name="email" autoComplete="username" required/></label>
        <label>Recovery code<input name="code" autoComplete="off" required maxLength={48}/></label>
        <label>New password<input type="password" name="password" autoComplete="new-password" required minLength={12} maxLength={128}/></label>
        <button className="button" disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</button>
        <Feedback text={error}/>
      </form>}
  </section>;
}
