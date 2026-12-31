import { useEffect, useState } from 'react';
import { api, formatINR } from '../api';

export default function Market() {
  const [prices, setPrices] = useState([]);
  const [listings, setListings] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    cropName: '', quantityQuintal: '', expectedPricePerQuintal: '', quality: 'good', description: ''
  });

  const load = async (query = '') => {
    try {
      const [priceData, listingData, mineData] = await Promise.all([
        api(`/market/prices${query ? `?search=${encodeURIComponent(query)}` : ''}`),
        api('/market/listings'),
        api('/market/listings?mine=true')
      ]);
      setPrices(priceData.prices);
      setListings(listingData.listings);
      setMyListings(mineData.listings);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api('/market/listings', {
        method: 'POST',
        body: {
          ...form,
          quantityQuintal: Number(form.quantityQuintal),
          expectedPricePerQuintal: Number(form.expectedPricePerQuintal)
        }
      });
      setForm({ cropName: '', quantityQuintal: '', expectedPricePerQuintal: '', quality: 'good', description: '' });
      load(search);
    } catch (err) {
      setError(err.message);
    }
  };

  const markSold = async (id) => {
    await api(`/market/listings/${id}`, { method: 'PUT', body: { status: 'sold' } });
    load(search);
  };

  return (
    <>
      <header className="page-head">
        <div><h1>🏪 Mandi aur Bikri / Market</h1><p className="muted">Bhav dekho, phir sahi daam par apni fasal becho.</p></div>
      </header>
      {error && <div className="alert">{error}</div>}

      <section className="card">
        <h2>Mandi Bhav (₹ / quintal)</h2>
        <form className="search-row" onSubmit={(e) => { e.preventDefault(); load(search); }}>
          <input placeholder="Fasal ya mandi khojein… jaise gehu, sarso" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn btn-primary">Khojein / Search</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Fasal</th><th>Mandi</th><th>Min</th><th>Max</th><th>Aam Bhav</th></tr></thead>
            <tbody>
              {prices.map((price) => (
                <tr key={price._id}>
                  <td><b>{price.commodityHindi || price.commodity}</b><small>{price.commodity}</small></td>
                  <td>{price.market}</td>
                  <td>{formatINR(price.minPricePerQuintal)}</td>
                  <td>{formatINR(price.maxPricePerQuintal)}</td>
                  <td><b className="text-green">{formatINR(price.modalPricePerQuintal)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {prices.length === 0 && <p className="muted">Koi bhav nahi mila. Seed script chalayi hai?</p>}
      </section>

      <section className="grid-2">
        <article className="card">
          <h2>Apni Fasal Bechne ke liye Lagayein</h2>
          <form className="form" onSubmit={submit}>
            <label>Fasal<input placeholder="Mustard / सरसों" value={form.cropName} onChange={(e) => setForm({ ...form, cropName: e.target.value })} required /></label>
            <label>Kitna hai? (quintal)<input type="number" min="0.01" step="0.1" value={form.quantityQuintal} onChange={(e) => setForm({ ...form, quantityQuintal: e.target.value })} required /></label>
            <label>Chaha Daam ₹/quintal<input type="number" min="1" value={form.expectedPricePerQuintal} onChange={(e) => setForm({ ...form, expectedPricePerQuintal: e.target.value })} required /></label>
            <label>Quality
              <select value={form.quality} onChange={(e) => setForm({ ...form, quality: e.target.value })}>
                <option value="premium">Bahut achhi / Premium</option>
                <option value="good">Achhi / Good</option>
                <option value="average">Theek / Average</option>
              </select>
            </label>
            <label>Note<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <button className="btn btn-primary btn-big">📣 Bikri Listing Lagayein</button>
          </form>

          <h3>Meri Listings</h3>
          <ul className="simple-list">
            {myListings.map((item) => (
              <li key={item._id}>
                <span>{item.cropName}<small>{item.quantityQuintal} quintal · {item.status}</small></span>
                <span><b>{formatINR(item.expectedPricePerQuintal)}/q</b>{' '}
                  {item.status === 'active' && <button className="btn btn-small" onClick={() => markSold(item._id)}>Bik Gayi</button>}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="card">
          <h2>Bikri ke liye Fasal (sab kisaan)</h2>
          <ul className="simple-list">
            {listings.map((item) => (
              <li key={item._id}>
                <span>
                  <b>{item.cropName}</b> — {item.quantityQuintal} quintal
                  <small>{item.sellerName} · {item.village || ''} {item.district || ''} · 📞 {item.sellerPhone}</small>
                </span>
                <b className="text-green">{formatINR(item.expectedPricePerQuintal)}/q</b>
              </li>
            ))}
          </ul>
          {listings.length === 0 && <p className="muted">Abhi koi listing nahi hai.</p>}
        </article>
      </section>
    </>
  );
}
