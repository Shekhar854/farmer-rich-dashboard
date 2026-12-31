import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '',
    village: '', district: '', state: 'Uttar Pradesh', totalLandAcres: ''
  });

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register({ ...form, totalLandAcres: Number(form.totalLandAcres || 0) });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card auth-card-wide">
        <div className="auth-hero">👨‍🌾</div>
        <h1>Naya Account / Register</h1>
        <p className="muted">Sirf mobile number aur password se shuru karein.</p>

        <form onSubmit={submit} className="form form-grid">
          <label>Naam / Name<input value={form.name} onChange={update('name')} required /></label>
          <label>Mobile Number<input inputMode="numeric" maxLength="10" value={form.phone} onChange={update('phone')} required /></label>
          <label>Email (optional)<input type="email" value={form.email} onChange={update('email')} /></label>
          <label>Password<input type="password" value={form.password} onChange={update('password')} required /></label>
          <label>Gaon / Village<input value={form.village} onChange={update('village')} /></label>
          <label>Jila / District<input value={form.district} onChange={update('district')} /></label>
          <label>Rajya / State<input value={form.state} onChange={update('state')} /></label>
          <label>Zameen (acre)<input type="number" min="0" step="0.1" value={form.totalLandAcres} onChange={update('totalLandAcres')} /></label>
          {error && <div className="alert full">{error}</div>}
          <button className="btn btn-primary btn-big full" disabled={busy}>
            {busy ? 'Rukiye…' : 'Account Banayein / Create Account'}
          </button>
        </form>

        <p>Pehle se account hai? <Link to="/login">Login karein</Link></p>
      </section>
    </div>
  );
}
