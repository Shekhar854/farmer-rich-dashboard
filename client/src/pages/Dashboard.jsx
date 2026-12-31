import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatINR } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard')
      .then((data) => setSummary(data.summary))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!summary) return <p className="muted">Dashboard load ho raha hai…</p>;

  const maxBar = Math.max(summary.income, summary.expense, 1);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Namaste, {user.name} 🙏</h1>
          <p className="muted">
            {summary.farm?.village || 'Apna gaon'}, {summary.farm?.district || ''} ·{' '}
            {summary.farm?.totalLandAcres || 0} acre zameen
          </p>
        </div>
        <Link className="btn btn-primary" to="/market">Aaj ke Mandi Bhav →</Link>
      </header>

      <section className="cards">
        <article className="card stat green">
          <span>💰 Kul Kamai / Income</span>
          <strong>{formatINR(summary.income)}</strong>
        </article>
        <article className="card stat red">
          <span>🧾 Kul Kharcha / Expense</span>
          <strong>{formatINR(summary.expense)}</strong>
        </article>
        <article className="card stat gold">
          <span>📈 Munafa / Profit</span>
          <strong>{formatINR(summary.profit)}</strong>
        </article>
        <article className="card stat">
          <span>🌾 Chalti Fasal / Active Crops</span>
          <strong>{summary.activeCropCount}</strong>
          <small>{summary.cropCount} total · {summary.activeListingCount} bikri listing</small>
        </article>
      </section>

      <section className="grid-2">
        <article className="card">
          <h2>Kamai vs Kharcha</h2>
          <div className="bar-row">
            <span>Kamai</span>
            <div className="bar-track"><div className="bar income" style={{ width: `${(summary.income / maxBar) * 100}%` }} /></div>
            <b>{formatINR(summary.income)}</b>
          </div>
          <div className="bar-row">
            <span>Kharcha</span>
            <div className="bar-track"><div className="bar expense" style={{ width: `${(summary.expense / maxBar) * 100}%` }} /></div>
            <b>{formatINR(summary.expense)}</b>
          </div>

          <h3>Recent Paisa / हाल का हिसाब</h3>
          {summary.recentTransactions.length === 0 && <p className="muted">Abhi koi entry nahi hai.</p>}
          <ul className="simple-list">
            {summary.recentTransactions.map((item) => (
              <li key={item._id}>
                <span>{item.title}</span>
                <b className={item.type === 'income' ? 'text-green' : 'text-red'}>
                  {item.type === 'income' ? '+' : '-'}{formatINR(item.amount)}
                </b>
              </li>
            ))}
          </ul>
          <Link className="btn btn-outline" to="/finance">Paisa Add Karein</Link>
        </article>

        <article className="card">
          <h2>Aaj ke Top Mandi Bhav</h2>
          <ul className="simple-list">
            {summary.topPrices.map((price) => (
              <li key={price._id}>
                <span>
                  {price.commodityHindi || price.commodity} · {price.commodity}
                  <small>{price.market}</small>
                </span>
                <b>{formatINR(price.modalPricePerQuintal)}/quintal</b>
              </li>
            ))}
          </ul>
          <Link className="btn btn-outline" to="/market">Saare Bhav Dekhein</Link>
        </article>
      </section>
    </>
  );
}
