import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/dashboard', '🏠 Dashboard / घर'],
  ['/crops', '🌾 Crops / फसल'],
  ['/finance', '💰 Paisa / पैसा'],
  ['/mandi', '📊 Mandi Bhav / मंडी भाव'],
  ['/market', '🏪 Mandi / मंडी'],
  ['/profile', '👨‍🌾 My Farm / मेरा खेत']
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🌱</span>
          <div>
            <strong>Kisan Samriddhi</strong>
            <small>Farmer Rich Dashboard</small>
          </div>
        </div>

        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/dashboard'} className="nav-link">
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <strong>{user?.name}</strong>
          <small>{user?.phone}</small>
          <button className="btn btn-light btn-block" onClick={handleLogout}>
            Logout / बाहर जाएं
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
