import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Notice } from '../components';

export default function FindLawyers() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ specialization: '', city: '' });
  const [lawyers, setLawyers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories));
  }, []);

  const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  async function search(e) {
    e?.preventDefault();
    setError('');
    const params = new URLSearchParams();
    if (filters.specialization) params.set('specialization', filters.specialization);
    if (filters.city.trim()) params.set('city', filters.city.trim());
    try {
      const d = await api(`/lawyers?${params}`, { token });
      setLawyers(d.lawyers);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Find a verified lawyer</h1>
        <p className="muted">Only lawyers whose credentials were checked by an administrator are listed.</p>
      </div>
      <form className="card" onSubmit={search}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Field label="Specialization" name="specialization">
              <select id="specialization" name="specialization" value={filters.specialization} onChange={set}>
                <option value="">Any</option>
                {categories.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Field label="City" name="city">
              <input id="city" name="city" placeholder="e.g. Lahore" value={filters.city} onChange={set} />
            </Field>
          </div>
          <button className="btn btn-primary" style={{ marginBottom: '0.9rem' }}>
            Search
          </button>
        </div>
      </form>
      <Notice kind="error">{error}</Notice>
      {lawyers && lawyers.length === 0 && (
        <div className="empty" style={{ marginTop: '1rem' }}>
          No lawyers found. Try another city or specialization.
        </div>
      )}
      {lawyers && lawyers.length > 0 && (
        <div className="grid" style={{ marginTop: '1rem' }}>
          {lawyers.map((l) => (
            <div key={l.id} className="card">
              <div className="row spread">
                <h3>{l.fullName}</h3>
                <span className="badge badge-solid">Verified</span>
              </div>
              <p className="muted small" style={{ margin: '0.25rem 0' }}>
                {l.specialization.name} · {l.city}
              </p>
              <p className="small" style={{ margin: 0 }}>
                {l.experienceYears} years of experience
              </p>
              <p className="small" style={{ margin: 0 }}>
                Phone: {l.phone}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
