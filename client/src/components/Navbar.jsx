import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotif } from '../context/NotifContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread } = useNotif();
  const nav = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="brand">📝 BlogSphere</Link>
      <nav>
        <NavLink to="/">Home</NavLink>
        {user && <NavLink to="/feed">My Feed</NavLink>}
        {user && ['author', 'admin'].includes(user.role) && <NavLink to="/dashboard">Dashboard</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {user ? (
          <>
            <NavLink to="/notifications">🔔{unread > 0 && <span className="badge">{unread}</span>}</NavLink>
            <NavLink to={`/profile/${user._id}`}>{user.name}</NavLink>
            <button className="link" onClick={() => { logout(); nav('/'); }}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="btn small">Sign up</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
