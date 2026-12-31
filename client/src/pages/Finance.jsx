import { useEffect, useMemo, useState } from 'react';
import { api, formatINR } from '../api';

export default function Finance() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: 'expense', category: 'seed', title: '', amount: '', paymentMode: 'cash', date: ''
  });

  const load = () =>
    api('/transactions').then((data) => setItems(data.transactions)).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const totals = useMemo(() => {
    const income = items.filter((i) => i.type === 'income').reduce((sum, i) => sum + i.amount, 0);
    const expense = items.filter((i) => i.type === 'expense').reduce((sum, i) => sum + i.amount, 0);
    return { income, expense, profit: income - expense };
  }, [items]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api('/transactions', {
        method: 'POST',
        body: { ...form, amount: Number(form.amount), date: form.date || undefined }
      });
      setForm({ ...form, title: '', amount: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await api(`/transactions/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <>
      <header className="page-head">
        <div><h1>💰 Paisa Hisab / Money Tracker</h1><p className="muted">Kamai aur kharcha likho, munafa khud dikhega.</p></div>
      </header>
      {error && <div className="alert">{error}</div>}

      <section className="cards">
        <article className="card stat green"><span>Kamai</span><strong>{formatINR(totals.income)}</strong></article>
        <article className="card stat red"><span>Kharcha</span><strong>{formatINR(totals.expense)}</strong></article>
        <article className="card stat gold"><span>Munafa</span><strong>{formatINR(totals.profit)}</strong></article>
      </section>

      <section className="card">
        <h2>Nayi Entry</h2>
        <form className="form form-grid" onSubmit={submit}>
          <label>Kamai ya Kharcha?
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="expense">Kharcha / Expense</option>
              <option value="income">Kamai / Income</option>
            </select>
          </label>
          <label>Kis cheez par?
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="seed">Beej / Seed</option>
              <option value="fertilizer">Khad / Fertilizer</option>
              <option value="pesticide">Dawai / Pesticide</option>
              <option value="labour">Majdoori / Labour</option>
              <option value="irrigation">Sinchai / Irrigation</option>
              <option value="transport">Transport</option>
              <option value="equipment">Machine</option>
              <option value="crop_sale">Fasal Bikri</option>
              <option value="subsidy">Sarkari Yojana / Subsidy</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>Naam / Title<input placeholder="Gehu beej" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label>Rakam ₹<input type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></label>
          <label>Payment
            <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
              <option value="cash">Cash</option><option value="upi">UPI</option>
              <option value="bank">Bank</option><option value="credit">Udhaar / Credit</option>
            </select>
          </label>
          <label>Tarikh<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <button className="btn btn-primary btn-big">➕ Entry Add Karein</button>
        </form>
      </section>

      <section className="card">
        <h2>Saari Entries</h2>
        <ul className="simple-list">
          {items.map((item) => (
            <li key={item._id}>
              <span>{item.title}<small>{new Date(item.date).toLocaleDateString('en-IN')} · {item.category}</small></span>
              <span>
                <b className={item.type === 'income' ? 'text-green' : 'text-red'}>
                  {item.type === 'income' ? '+' : '-'}{formatINR(item.amount)}
                </b>{' '}
                <button className="btn btn-small btn-danger" onClick={() => remove(item._id)}>✕</button>
              </span>
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="muted">Abhi koi entry nahi hai.</p>}
      </section>
    </>
  );
}
