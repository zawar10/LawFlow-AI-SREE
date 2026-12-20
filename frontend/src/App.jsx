import { Routes, Route, Link, Navigate } from 'react-router';
import { AuthProvider, useAuth } from './auth';
import { Navbar, ProtectedRoute } from './Navbar.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewQuery from './pages/NewQuery.jsx';
import MyQueries from './pages/MyQueries.jsx';
import QueryResult from './pages/QueryResult.jsx';
import Templates from './pages/Templates.jsx';
import LawyerProfile from './pages/LawyerProfile.jsx';
import AdminLawyers from './pages/AdminLawyers.jsx';
import FindLawyers from './pages/FindLawyers.jsx';

const client = (page) => <ProtectedRoute roles={['client']}>{page}</ProtectedRoute>;

function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return (
    <div className="hero">
      <h1>LawFlow AI</h1>
      <p className="muted">A structured first step for legal problems in Pakistan.</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Link className="btn btn-primary" to="/register">
          Create an account
        </Link>
        <Link className="btn" to="/login">
          Log in
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/queries" element={client(<MyQueries />)} />
          <Route path="/queries/new" element={client(<NewQuery />)} />
          <Route path="/queries/:id" element={client(<QueryResult />)} />
          <Route path="/templates" element={client(<Templates />)} />
          <Route path="/lawyer/profile" element={<ProtectedRoute roles={['lawyer']}><LawyerProfile /></ProtectedRoute>} />
          <Route path="/admin/lawyers" element={<ProtectedRoute roles={['admin']}><AdminLawyers /></ProtectedRoute>} />
          <Route path="/lawyers" element={client(<FindLawyers />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </AuthProvider>
  );
}
