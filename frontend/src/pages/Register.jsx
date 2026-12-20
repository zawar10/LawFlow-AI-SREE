import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api';
import { Field, Notice } from '../components';
import { validateRegistration } from '../validation';

const empty = { name: '', email: '', password: '', confirmPassword: '', role: 'client' };

export default function Register() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    const found = validateRegistration(form);
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api('/auth/register', { method: 'POST', body: form });
      navigate('/login', { state: { message: 'Account created. Please log in.' } });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Create an account</h1>
      <p className="muted">Save your legal queries securely.</p>
      <Notice kind="error">{message}</Notice>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Full name" name="name" error={errors.name}>
          <input id="name" name="name" value={form.name} onChange={set} />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input id="email" name="email" type="email" value={form.email} onChange={set} />
        </Field>
        <Field label="Password" name="password" error={errors.password} hint="8+ characters, upper and lower case, a number">
          <input id="password" name="password" type="password" value={form.password} onChange={set} />
        </Field>
        <Field label="Confirm password" name="confirmPassword" error={errors.confirmPassword}>
          <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={set} />
        </Field>
        <fieldset className="radio-row">
          <legend className="field-label">I am a</legend>
          <label>
            <input type="radio" name="role" value="client" checked={form.role === 'client'} onChange={set} /> Client
          </label>
          <label>
            <input type="radio" name="role" value="lawyer" checked={form.role === 'lawyer'} onChange={set} /> Lawyer
          </label>
        </fieldset>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="muted center">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
