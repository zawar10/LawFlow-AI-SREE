import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { useAuth } from '../auth';
import { Notice } from '../components';
import { formatDate, preview } from '../format';

export default function MyQueries() {
  const { token } = useAuth();
  const [queries, setQueries] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/queries', { token })
      .then((data) => setQueries(data.queries))
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <div>
      <div className="row spread page-head">
        <div>
          <h1>My queries</h1>
          <p className="muted">Your saved legal problems, newest first.</p>
        </div>
        <Link className="btn btn-primary" to="/queries/new">
          New query
        </Link>
      </div>
      <Notice kind="error">{error}</Notice>
      {queries && queries.length === 0 && <div className="empty">You have not submitted any queries yet.</div>}
      {queries && queries.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {queries.map((q) => (
              <tr key={q.id}>
                <td className="small">{formatDate(q.createdAt)}</td>
                <td>
                  <span className="badge">{q.category.name}</span>
                </td>
                <td>{preview(q.description)}</td>
                <td>
                  <Link to={`/queries/${q.id}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
