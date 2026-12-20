import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Disclaimer, Field, Notice } from '../components';
import { requiredFields } from '../validation';

export default function Templates() {
  const { token } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [active, setActive] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ kind: 'error', text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/templates')
      .then((data) => setTemplates(data.templates))
      .catch((err) => setMessage({ kind: 'error', text: err.message }));
  }, []);

  function choose(t) {
    setActive(t);
    setValues({});
    setErrors({});
    setMessage({ kind: 'error', text: '' });
  }

  const set = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function download(e) {
    e.preventDefault();
    const required = active.fields.filter((f) => f.required).map((f) => [f.name, f.label]);
    const found = requiredFields(values, required);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const res = await api(`/templates/${active.key}/pdf`, { method: 'POST', token, body: values, raw: true });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lawflow-${active.key}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Revoking straight away can cancel the download in Chrome, so wait a moment.
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMessage({ kind: 'success', text: 'Your PDF has been downloaded.' });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Document templates</h1>
        <p className="muted">Fill in a template and download it as a PDF.</p>
      </div>
      <div className="grid">
        {templates.map((t) => (
          <button
            key={t.key}
            type="button"
            className="card"
            style={{ textAlign: 'left', cursor: 'pointer', borderWidth: active?.key === t.key ? 2 : 1, borderColor: active?.key === t.key ? '#111' : undefined }}
            onClick={() => choose(t)}
          >
            <h3>{t.title}</h3>
            <p className="muted small">{t.fields.filter((f) => f.required).length} required fields</p>
          </button>
        ))}
      </div>

      <Notice kind={message.kind}>{message.text}</Notice>

      {active && (
        <form className="card" onSubmit={download} noValidate style={{ marginTop: '1.25rem' }}>
          <h2 style={{ marginTop: 0 }}>{active.title}</h2>
          {active.fields.map((f) => (
            <Field key={f.name} label={`${f.label}${f.required ? ' *' : ''}`} name={f.name} error={errors[f.name]}>
              {f.type === 'textarea' ? (
                <textarea id={f.name} name={f.name} value={values[f.name] || ''} onChange={set} style={{ minHeight: 90 }} />
              ) : (
                <input id={f.name} name={f.name} type={f.type || 'text'} value={values[f.name] || ''} onChange={set} />
              )}
            </Field>
          ))}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Preparing PDF...' : 'Download PDF'}
          </button>
          <Disclaimer />
        </form>
      )}
    </div>
  );
}
