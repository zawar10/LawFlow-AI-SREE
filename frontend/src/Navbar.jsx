import { NavLink, Navigate, useNavigate } from 'react-router';
import { useAuth } from './auth';

const LINKS = {
  client: [
    ['/dashboard', 'Dashboard'],
    ['/queries/new', 'New query'],
    ['/queries', 'My queries'],
    ['/templates', 'Templates'],
    ['/lawyers', 'Find a lawyer'],
  ],
  lawyer: [
    ['/dashboard', 'Dashboard'],
    ['/lawyer/profile', 'My profile'],
  ],
  admin: [
    ['/dashboard', 'Dashboard'],
    ['/admin/lawyers', 'Lawyer verification'],
  ],
};

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login', { state: { message: 'You have been logged out.' } });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={user ? '/dashboard' : '/'} className="brand">
          LawFlow AI
        </NavLink>
        <nav className="nav-links">
          {user &&
            (LINKS[user.role] || []).map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
              </NavLink>
            ))}
        </nav>
        {user ? (
          <span className="nav-user">
            {user.name}
            <button className="btn btn-sm" onClick={onLogout}>
              Log out
            </button>
          </span>
        ) : (
          <span className="nav-links" style={{ flex: 0 }}>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </span>
        )}
      </div>
    </header>
  );
}

// Sends visitors to the login page, and blocks roles that may not open a page.
export function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
