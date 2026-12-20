import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Notice } from '../components';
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
        <h1>Your query</h1>
        <Link to="/queries">Back to my queries</Link>
      </div>
      <div className="card">
        <div className="row spread">
          <span className="badge badge-solid">{query.category.name}</span>
          <span className="muted small">Submitted {formatDate(query.createdAt)}</span>
        </div>
        <p style={{ whiteSpace: 'pre-wrap' }}>{query.description}</p>
      </div>
    </div>
  );
}
