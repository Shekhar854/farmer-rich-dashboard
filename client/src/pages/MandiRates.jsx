import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, formatINR } from '../api';

const STATES = [
  'Uttar Pradesh', 'Madhya Pradesh', 'Rajasthan', 'Haryana', 'Punjab',
  'Bihar', 'Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu',
  'Andhra Pradesh', 'Telangana', 'West Bengal', 'Odisha', 'Chhattisgarh',
  'Uttarakhand', 'Jharkhand', 'Assam', 'Kerala', 'Himachal Pradesh'
];

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MandiRates() {
  const [state, setState] = useState('Uttar Pradesh');
  const [commodity, setCommodity] = useState('');
  const [search, setSearch] = useState('');
  const [prices, setPrices] = useState([]);
  const [summary, setSummary] = useState([]);
  const [source, setSource] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (selectedState, refresh = false) => {
    setLoading(true);
    setError('');
    try {
      const refreshParam = refresh ? '&refresh=1' : '';
      const [priceData, summaryData] = await Promise.all([
        api(`/market/live-prices?state=${encodeURIComponent(selectedState)}&limit=300${refreshParam}`),
        api(`/market/live-prices/summary?state=${encodeURIComponent(selectedState)}${refreshParam}`)
      ]);
      setPrices(priceData.prices || []);
      setSummary(summaryData.summary || []);
      setSource(priceData.source || '');
      setUpdatedAt(priceData.updatedAt || null);
      setMessage(priceData.message || '');
      setCommodity('');
      setSearch('');
    } catch (err) {
      setError('Rates load nahi ho paaye. Internet check karke dobara try karein.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(state); }, [state, load]);

  const commodities = useMemo(
    () => [...new Set(prices.map((p) => p.commodity))].sort(),
    [prices]
  );

  const visiblePrices = useMemo(() => {
    const term = search.trim().toLowerCase();
    return prices.filter((p) => {
      if (commodity && p.commodity !== commodity) return false;
      if (!term) return true;
      return [p.commodity, p.market, p.district]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));
    });
  }, [prices, commodity, search]);

  const chartData = summary.slice(0, 10);
  const chartMax = Math.max(...chartData.map((item) => item.avgModalPrice), 1);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>📊 Aaj ke Mandi Bhav / आज के मंडी भाव</h1>
          <p className="muted">
            Sarkari (government) data se roz ke mandi rates — bechne se pehle sahi daam jaano.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => load(state, true)}
          disabled={loading}
        >
          {loading ? 'Rukiye…' : '🔄 Rates Refresh Karein'}
        </button>
      </header>

      <section className="card">
        <div className="form form-grid">
          <label>
            Rajya / State chunein
            <select value={state} onChange={(e) => setState(e.target.value)}>
              {STATES.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Fasal / Commodity chunein
            <select value={commodity} onChange={(e) => setCommodity(e.target.value)}>
              <option value="">Sabhi fasalein</option>
              {commodities.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Khojein / Search (fasal ya mandi)
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Jaise: Wheat, Agra…"
            />
          </label>
        </div>
        <p className="mandi-source">
          Source: data.gov.in / Agmarknet (Sarkari data, roz update hota hai)
          {source === 'saved' ? ' — abhi saved rates dikh rahe hain' : ''}
          {updatedAt ? ` · Last updated: ${formatDate(updatedAt)}` : ''}
        </p>
        {message && <div className="alert">{message}</div>}
        {error && <div className="alert">{error}</div>}
      </section>

      {loading ? (
        <section className="card">
          <p className="mandi-loading">⏳ Mandi rates load ho rahe hain, thoda rukiye…</p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>Top Fasalon ke Average Bhav (₹ / quintal)</h2>
            {chartData.length === 0 ? (
              <p className="muted">Is rajya ke liye abhi chart data nahi mila.</p>
            ) : (
              <div className="mandi-chart">
                {chartData.map((item) => (
                  <div className="mandi-chart-row" key={item.commodity}>
                    <span className="mandi-chart-label">{item.commodity}</span>
                    <div className="mandi-chart-track">
                      <div
                        className="mandi-chart-bar"
                        style={{ width: `${Math.max((item.avgModalPrice / chartMax) * 100, 3)}%` }}
                      />
                    </div>
                    <strong className="mandi-chart-value">{formatINR(item.avgModalPrice)}</strong>
                  </div>
                ))}
                <p className="muted mandi-chart-note">
                  Average modal price hai — matlab zyadatar bikri jis daam par hui.
                </p>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Poore Rates — {state} ({visiblePrices.length})</h2>
            {visiblePrices.length === 0 ? (
              <p className="muted">
                Koi rate nahi mila. Doosra rajya ya fasal chun kar dekhein, ya Refresh dabayein.
              </p>
            ) : (
              <div className="mandi-table-wrap">
                <table className="mandi-table">
                  <thead>
                    <tr>
                      <th>Fasal</th>
                      <th>Mandi</th>
                      <th>Zila</th>
                      <th>Kam se kam</th>
                      <th>Aam daam (Modal)</th>
                      <th>Zyada se zyada</th>
                      <th>Tareekh</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePrices.map((p, index) => (
                      <tr key={`${p.commodity}-${p.market}-${index}`}>
                        <td><strong>{p.commodity}</strong>{p.variety ? <small>{p.variety}</small> : null}</td>
                        <td>{p.market}</td>
                        <td>{p.district || '—'}</td>
                        <td>{p.minPrice != null ? formatINR(p.minPrice) : '—'}</td>
                        <td className="mandi-modal">{p.modalPrice != null ? formatINR(p.modalPrice) : '—'}</td>
                        <td>{p.maxPrice != null ? formatINR(p.maxPrice) : '—'}</td>
                        <td>{formatDate(p.arrivalDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="muted mandi-chart-note">
              Saare daam ₹ per quintal (100 kg) mein hain.
            </p>
          </section>
        </>
      )}
    </>
  );
}
