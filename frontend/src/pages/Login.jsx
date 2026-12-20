import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Notice } from '../components';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Email and password are required');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { token, user } = await api('/auth/login', { method: 'POST', body: form });
      login(token, user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Log in</h1>
      <p className="muted">Access your legal queries and guidance.</p>
      <Notice kind="success">{location.state?.message}</Notice>
      <Notice kind="error">{error}</Notice>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Email" name="email">
          <input id="email" name="email" type="email" value={form.email} onChange={set} />
        </Field>
        <Field label="Password" name="password">
          <input id="password" name="password" type="password" value={form.password} onChange={set} />
        </Field>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="muted center">
        New to LawFlow? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
