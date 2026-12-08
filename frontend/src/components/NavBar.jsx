import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/book') : '/'} className="brand">
        <span className="brand-mark" aria-hidden="true">+</span>
        MediSlot
      </Link>
      <div className="links">
        {!token && <NavLink to="/">Sign in</NavLink>}
        {token && <NavLink to="/book">Book appointment</NavLink>}
        {token && <NavLink to="/my-appointments">My appointments</NavLink>}
        {token && role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
      </div>
      {token && (
        <div className="user">
          <span className="user-avatar" aria-hidden="true">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          <span className="user-name">{user?.name} <span className="role-label">{role}</span></span>
          <button className="logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      )}
    </nav>
  );
}
