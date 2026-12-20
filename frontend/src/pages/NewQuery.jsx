import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Notice } from '../components';

const MAX = 2000;

export default function NewQuery() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!description.trim()) found.description = 'Please describe your problem';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage('');
    try {
      const { query } = await api('/queries', { method: 'POST', token, body: { description } });
      navigate(`/queries/${query.id}`);
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h1>Describe your legal problem</h1>
      <p className="muted">Write what happened in English. Include dates, places and who was involved.</p>
      <Notice kind="error">{message}</Notice>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Problem description" name="description" error={errors.description}>
          <textarea
            id="description"
            maxLength={MAX}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Example: I paid a seller Rs. 80,000 online for a phone and he blocked my number..."
          />
        </Field>
        <div className="counter">
          {description.length} / {MAX}
        </div>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : 'Get guidance'}
        </button>
      </form>
    </div>
  );
}
