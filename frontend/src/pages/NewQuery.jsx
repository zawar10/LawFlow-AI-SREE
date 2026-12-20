import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Notice } from '../components';

const MAX = 2000;

export default function NewQuery() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ description: '', category: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setMessage(err.message));
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const chosen = categories.find((c) => c.key === form.category);

  async function onSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!form.description.trim()) found.description = 'Please describe your problem';
    if (!form.category) found.category = 'Choose the legal category that fits your problem';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage('');
    try {
      const { query } = await api('/queries', { method: 'POST', token, body: form });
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
            name="description"
            maxLength={MAX}
            value={form.description}
            onChange={set}
            placeholder="Example: I paid a seller Rs. 80,000 online for a phone and he blocked my number..."
          />
        </Field>
        <div className="counter">
          {form.description.length} / {MAX}
        </div>
        <Field label="Legal category" name="category" error={errors.category} hint={chosen?.description}>
          <select id="category" name="category" value={form.category} onChange={set}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.key} value={c.key}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : 'Get guidance'}
        </button>
      </form>
    </div>
  );
}
