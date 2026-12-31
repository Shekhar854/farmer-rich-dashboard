import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: '9876543210', password: 'demo123' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="auth-hero">🌱</div>
        <h1>Kisan Samriddhi</h1>
        <p className="muted">Login karein aur apna khet, paisa aur mandi ek jagah dekhein.</p>

        <form onSubmit={submit} className="form">
          <label>
            Mobile Number / मोबाइल नंबर
            <input
              inputMode="numeric"
              maxLength="10"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </label>
          <label>
            Password / पासवर्ड
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
          {error && <div className="alert">{error}</div>}
          <button className="btn btn-primary btn-big" disabled={busy}>
            {busy ? 'Rukiye…' : 'Login / अंदर जाएं'}
          </button>
        </form>

        <p className="demo-note">Demo account ready hai — bas Login dabao, Ramesh kisan ka poora data dikhega</p>
        <p>
          Naya account? <Link to="/register">Register karein</Link>
        </p>
      </section>
    </div>
  );
}
