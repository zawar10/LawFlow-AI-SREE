import { Routes, Route, Link } from 'react-router';
import Register from './pages/Register.jsx';

function Home() {
  return (
    <div className="hero">
      <h1>LawFlow AI</h1>
      <p className="muted">A structured first step for legal problems in Pakistan.</p>
      <Link className="btn btn-primary" to="/register">
        Create an account
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <main className="container">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </main>
  );
}
