import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Field, Notice } from '../components';

const empty = { fullName: '', barCouncilNumber: '', specialization: '', city: '', experienceYears: '', phone: '' };
const MAX_BYTES = 5 * 1024 * 1024;

function StatusBadge({ status }) {
  const cls = status === 'Approved' ? 'badge badge-solid' : status === 'Rejected' ? 'badge badge-outline' : 'badge';
  return <span className={cls}>{status}</span>;
}

export default function LawyerProfile() {
  const { token, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ ...empty, fullName: user.name });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ kind: 'error', text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories));
    api('/lawyers/me', { token }).then((d) => {
      if (!d.profile) return;
      setProfile(d.profile);
      const p = d.profile;
      setForm({
        fullName: p.fullName,
        barCouncilNumber: p.barCouncilNumber,
        specialization: p.specialization.key,
        city: p.city,
        experienceYears: String(p.experienceYears),
        phone: p.phone,
      });
    });
  }, [token]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    const found = {};
    Object.entries({ fullName: 'Full name', barCouncilNumber: 'Licence number', city: 'City', phone: 'Phone number' }).forEach(
      ([k, label]) => {
        if (!form[k].trim()) found[k] = `${label} is required`;
      }
    );
    if (!form.specialization) found.specialization = 'Choose your specialization';
    if (form.experienceYears === '') found.experienceYears = 'Enter your years of experience';
    if (!file && !profile) found.credential = 'Upload your Bar Council licence or ID card (PDF or JPG)';
    if (file && !['application/pdf', 'image/jpeg'].includes(file.type)) found.credential = 'Only PDF or JPG files are accepted';
    if (file && file.size > MAX_BYTES) found.credential = 'The file must be 5 MB or smaller';
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    if (file) body.append('credential', file);
    setBusy(true);
    try {
      const d = await api('/lawyers/me', { method: 'PUT', token, body });
      setProfile(d.profile);
      setFile(null);
      setMessage({ kind: 'success', text: d.message });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="row spread">
        <h1>My lawyer profile</h1>
        {profile && <StatusBadge status={profile.status} />}
      </div>
      {!profile && <p className="muted">Submit your details and credentials. Your profile stays hidden until an administrator approves it.</p>}
      {profile?.status === 'Pending' && <Notice>Your profile is waiting for verification. It is not publicly listed yet.</Notice>}
      {profile?.status === 'Approved' && <Notice kind="success">Your profile is verified and listed in the lawyer directory.</Notice>}
      {profile?.status === 'Rejected' && (
        <Notice kind="error">
          Your profile was rejected: {profile.rejectionReason}. Update your details and submit again.
        </Notice>
      )}
      <Notice kind={message.kind}>{message.text}</Notice>
      <form onSubmit={onSubmit} noValidate>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Field label="Full name" name="fullName" error={errors.fullName}>
            <input id="fullName" name="fullName" value={form.fullName} onChange={set} />
          </Field>
          <Field label="Bar Council licence number" name="barCouncilNumber" error={errors.barCouncilNumber}>
            <input id="barCouncilNumber" name="barCouncilNumber" value={form.barCouncilNumber} onChange={set} />
          </Field>
          <Field label="Specialization" name="specialization" error={errors.specialization}>
            <select id="specialization" name="specialization" value={form.specialization} onChange={set}>
              <option value="">Select</option>
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="City" name="city" error={errors.city}>
            <input id="city" name="city" value={form.city} onChange={set} />
          </Field>
          <Field label="Years of experience" name="experienceYears" error={errors.experienceYears}>
            <input id="experienceYears" name="experienceYears" type="number" min="0" max="60" value={form.experienceYears} onChange={set} />
          </Field>
          <Field label="Phone number" name="phone" error={errors.phone}>
            <input id="phone" name="phone" value={form.phone} onChange={set} />
          </Field>
        </div>
        <Field
          label="Credential file (PDF or JPG, up to 5 MB)"
          name="credential"
          error={errors.credential}
          hint={profile?.credentialName ? `Current file: ${profile.credentialName}` : undefined}
        >
          <input id="credential" type="file" accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg" onChange={(e) => setFile(e.target.files[0] || null)} />
        </Field>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Submitting...' : profile ? 'Update and resubmit' : 'Submit for verification'}
        </button>
      </form>
    </div>
  );
}
