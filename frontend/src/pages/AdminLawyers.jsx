import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Notice } from '../components';
import { formatDate } from '../format';

export default function AdminLawyers() {
  const { token } = useAuth();
  const [status, setStatus] = useState('Pending');
  const [lawyers, setLawyers] = useState([]);
  const [reasons, setReasons] = useState({});
  const [rejecting, setRejecting] = useState(null);
  const [message, setMessage] = useState({ kind: 'success', text: '' });

  const load = useCallback(() => {
    api(`/admin/lawyers?status=${status}`, { token })
      .then((d) => setLawyers(d.lawyers))
      .catch((err) => setMessage({ kind: 'error', text: err.message }));
  }, [status, token]);

  useEffect(load, [load]);

  async function openCredential(id) {
    const res = await api(`/admin/lawyers/${id}/credential`, { token, raw: true });
    const url = URL.createObjectURL(await res.blob());
    window.open(url, '_blank', 'noopener');
  }

  async function approve(id) {
    const d = await api(`/admin/lawyers/${id}/approve`, { method: 'POST', token });
    setMessage({ kind: 'success', text: d.message });
    load();
  }

  async function reject(id) {
    const reason = (reasons[id] || '').trim();
    if (!reason) {
      setMessage({ kind: 'error', text: 'Give a reason before rejecting a profile.' });
      return;
    }
    const d = await api(`/admin/lawyers/${id}/reject`, { method: 'POST', token, body: { reason } });
    setMessage({ kind: 'success', text: d.message });
    setRejecting(null);
    load();
  }

  return (
    <div>
      <div className="row spread page-head">
        <div>
          <h1>Lawyer verification</h1>
          <p className="muted">Check each lawyer's credentials before they are listed.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 'auto' }}>
          <option>Pending</option>
          <option>Approved</option>
          <option>Rejected</option>
        </select>
      </div>
      <Notice kind={message.kind}>{message.text}</Notice>
      {lawyers.length === 0 ? (
        <div className="empty">No {status.toLowerCase()} profiles.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Lawyer</th>
              <th>Licence</th>
              <th>Specialization</th>
              <th>Submitted</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {lawyers.map((l) => (
              <tr key={l.id}>
                <td>
                  <strong>{l.fullName}</strong>
                  <div className="muted small">
                    {l.email} · {l.city} · {l.experienceYears} yrs
                  </div>
                </td>
                <td>
                  {l.barCouncilNumber}
                  <div>
                    <button className="btn-link small" onClick={() => openCredential(l.id)}>
                      View {l.credentialName}
                    </button>
                  </div>
                </td>
                <td>{l.specialization}</td>
                <td className="small">{formatDate(l.submittedAt)}</td>
                <td>
                  {l.status === 'Pending' && rejecting !== l.id && (
                    <div className="row">
                      <button className="btn btn-primary btn-sm" onClick={() => approve(l.id)}>
                        Approve
                      </button>
                      <button className="btn btn-sm" onClick={() => setRejecting(l.id)}>
                        Reject
                      </button>
                    </div>
                  )}
                  {rejecting === l.id && (
                    <div className="stack" style={{ minWidth: 220 }}>
                      <input
                        placeholder="Reason for rejection"
                        value={reasons[l.id] || ''}
                        onChange={(e) => setReasons({ ...reasons, [l.id]: e.target.value })}
                      />
                      <div className="row">
                        <button className="btn btn-primary btn-sm" onClick={() => reject(l.id)}>
                          Confirm reject
                        </button>
                        <button className="btn-link small" onClick={() => setRejecting(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  {l.status === 'Rejected' && <span className="small">Reason: {l.rejectionReason}</span>}
                  {l.status === 'Approved' && <span className="badge badge-solid">Approved</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
