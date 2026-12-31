import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [farm, setFarm] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/farm').then((data) => setFarm(data.farm)).catch((e) => setError(e.message));
  }, []);

  if (!farm) return <p className="muted">{error || 'Load ho raha hai…'}</p>;

  const update = (field) => (event) => setFarm({ ...farm, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    try {
      const data = await api('/farm', {
        method: 'PUT',
        body: { ...farm, totalLandAcres: Number(farm.totalLandAcres || 0) }
      });
      setFarm(data.farm);
      setMessage('Save ho gaya! ✅');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>👨‍🌾 Mera Khet / My Farm</h1>
          <p className="muted">{user.name} · {user.phone}</p>
        </div>
      </header>
      {error && <div className="alert">{error}</div>}
      {message && <div className="success">{message}</div>}

      <section className="card">
        <form className="form form-grid" onSubmit={submit}>
          <label>Khet ka Naam<input value={farm.farmName || ''} onChange={update('farmName')} /></label>
          <label>Gaon / Village<input value={farm.village || ''} onChange={update('village')} /></label>
          <label>Jila / District<input value={farm.district || ''} onChange={update('district')} /></label>
          <label>Rajya / State<input value={farm.state || ''} onChange={update('state')} /></label>
          <label>Zameen (acre)<input type="number" min="0" step="0.1" value={farm.totalLandAcres || 0} onChange={update('totalLandAcres')} /></label>
          <label>Mitti / Soil
            <select value={farm.soilType} onChange={update('soilType')}>
              <option value="loamy">Domat / Loamy</option>
              <option value="alluvial">Alluvial</option>
              <option value="black">Kaali / Black</option>
              <option value="red">Laal / Red</option>
              <option value="sandy">Retili / Sandy</option>
              <option value="clay">Chikni / Clay</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>Paani / Irrigation
            <select value={farm.irrigationType} onChange={update('irrigationType')}>
              <option value="drip">Drip</option>
              <option value="borewell">Borewell</option>
              <option value="canal">Nahar / Canal</option>
              <option value="sprinkler">Sprinkler</option>
              <option value="rainfed">Baarish / Rainfed</option>
              <option value="other">Other</option>
            </select>
          </label>
          <button className="btn btn-primary btn-big">Save Karein</button>
        </form>
      </section>
    </>
  );
}
