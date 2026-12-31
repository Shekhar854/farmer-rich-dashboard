import { useEffect, useState } from 'react';
import { api } from '../api';

const empty = {
  cropName: '', season: 'rabi', areaAcres: '', status: 'planned',
  expectedYieldQuintal: '', sowingDate: '', expectedHarvestDate: ''
};

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const load = () => api('/crops').then((data) => setCrops(data.crops)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api('/crops', {
        method: 'POST',
        body: {
          ...form,
          areaAcres: Number(form.areaAcres),
          expectedYieldQuintal: Number(form.expectedYieldQuintal || 0),
          sowingDate: form.sowingDate || undefined,
          expectedHarvestDate: form.expectedHarvestDate || undefined
        }
      });
      setForm(empty);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await api(`/crops/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <>
      <header className="page-head">
        <div><h1>🌾 Meri Fasal / My Crops</h1><p className="muted">Kaunsi fasal, kitni zameen, kab kategi — sab yahan.</p></div>
      </header>
      {error && <div className="alert">{error}</div>}

      <section className="card">
        <h2>Nayi Fasal Add Karein</h2>
        <form className="form form-grid" onSubmit={submit}>
          <label>Fasal ka Naam<input placeholder="Wheat / गेहूं" value={form.cropName} onChange={(e) => setForm({ ...form, cropName: e.target.value })} required /></label>
          <label>Mausam / Season
            <select value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}>
              <option value="kharif">Kharif (बरसात)</option>
              <option value="rabi">Rabi (सर्दी)</option>
              <option value="zaid">Zaid (गर्मी)</option>
            </select>
          </label>
          <label>Zameen (acre)<input type="number" min="0.01" step="0.1" value={form.areaAcres} onChange={(e) => setForm({ ...form, areaAcres: e.target.value })} required /></label>
          <label>Halat / Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="planned">Plan hai</option>
              <option value="sown">Bo di hai</option>
              <option value="growing">Bad rahi hai</option>
              <option value="ready">Taiyaar hai</option>
              <option value="harvested">Kat gayi</option>
              <option value="sold">Bik gayi</option>
            </select>
          </label>
          <label>Expected Upaj (quintal)<input type="number" min="0" value={form.expectedYieldQuintal} onChange={(e) => setForm({ ...form, expectedYieldQuintal: e.target.value })} /></label>
          <label>Bone ki Tarikh<input type="date" value={form.sowingDate} onChange={(e) => setForm({ ...form, sowingDate: e.target.value })} /></label>
          <label>Katne ki Tarikh<input type="date" value={form.expectedHarvestDate} onChange={(e) => setForm({ ...form, expectedHarvestDate: e.target.value })} /></label>
          <button className="btn btn-primary btn-big">➕ Fasal Add Karein</button>
        </form>
      </section>

      <section className="cards">
        {crops.map((crop) => (
          <article className="card" key={crop._id}>
            <h3>{crop.cropName}</h3>
            <p className="muted">{crop.season} · {crop.areaAcres} acre · {crop.status}</p>
            <p>Expected upaj: <b>{crop.expectedYieldQuintal || 0} quintal</b></p>
            <button className="btn btn-danger" onClick={() => remove(crop._id)}>Delete / हटाएं</button>
          </article>
        ))}
        {crops.length === 0 && <p className="muted">Abhi koi fasal add nahi hai.</p>}
      </section>
    </>
  );
}
