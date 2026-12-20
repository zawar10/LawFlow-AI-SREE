import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Disclaimer, Notice } from '../components';
import { formatDate } from '../format';

export default function QueryResult() {
  const { id } = useParams();
  const { token } = useAuth();
  const [query, setQuery] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/queries/${id}`, { token })
      .then((data) => setQuery(data.query))
      .catch((err) => setError(err.message));
  }, [id, token]);

  if (error) return <Notice kind="error">{error}</Notice>;
  if (!query) return <p className="muted">Loading...</p>;

  return (
    <div className="stack">
      <div className="row spread">
        <h1>Guidance for your problem</h1>
        <Link to="/queries">Back to my queries</Link>
      </div>

      <div className="card">
        <div className="row spread">
          <span className="badge badge-solid">{query.category.name}</span>
          <span className="muted small">Submitted {formatDate(query.createdAt)}</span>
        </div>
        <p style={{ whiteSpace: 'pre-wrap' }}>{query.description}</p>
        <p className="small muted" style={{ margin: 0 }}>
          {query.categorySource === 'ai'
            ? `Category detected by AI (${Math.round(query.ai.confidence * 100)}% confidence) and confirmed by you.`
            : query.ai
              ? `Category chosen by you. The AI suggested ${query.ai.name} (${Math.round(query.ai.confidence * 100)}%).`
              : 'Category chosen by you.'}
        </p>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Laws and sections that may apply</h2>
        {query.laws.map((law) => (
          <div className="law" key={`${law.act}-${law.section}`}>
            <h3>
              {law.act} — {/^\d/.test(law.section) ? `Section ${law.section}` : law.section}
            </h3>
            <p className="muted small" style={{ margin: 0 }}>
              {law.summary}
            </p>
          </div>
        ))}
      </section>

      <div className="notice">
        <strong>Your next step: </strong>
        {query.nextStep}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '3fr 2fr' }}>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Action plan</h2>
          <ol className="steps">
            {query.actionPlan.map((step, i) => (
              <li key={step} className={i === 0 ? 'next' : ''}>
                {step}
              </li>
            ))}
          </ol>
        </section>
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Evidence and documents to collect</h2>
          <ul className="checklist">
            {query.checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="row">
        <Link className="btn" to="/templates">
          Prepare a complaint, FIR or legal notice
        </Link>
        <Link className="btn" to="/lawyers">
          Find a verified lawyer
        </Link>
      </div>

      <Disclaimer text={query.disclaimer} />
    </div>
  );
}
