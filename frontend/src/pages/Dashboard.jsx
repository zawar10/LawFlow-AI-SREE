import { Link } from 'react-router';
import { useAuth } from '../auth';

// Role dashboard: each role sees the actions it is allowed to take.
const ACTIONS = {
  client: [
    { to: '/queries/new', title: 'Describe a problem', text: 'Write what happened and get structured guidance.' },
    { to: '/queries', title: 'My queries', text: 'See your saved queries, newest first.' },
  ],
  lawyer: [],
  admin: [],
};

export default function Dashboard() {
  const { user } = useAuth();
  const actions = ACTIONS[user.role] || [];
  return (
    <div>
      <div className="page-head">
        <h1>Welcome, {user.name}</h1>
        <p className="muted">
          Signed in as <span className="badge">{user.role}</span>
        </p>
      </div>
      <div className="grid">
        {actions.map((a) => (
          <Link key={a.to} to={a.to} className="card" style={{ textDecoration: 'none' }}>
            <h3>{a.title}</h3>
            <p className="muted small">{a.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
