import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api('/admin/stats').then(setStats).catch((e) => setError(e.message));
    api('/admin/users').then((d) => setUsers(d.users)).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const setRole = async (id, role) => {
    await api(`/admin/users/${id}/role`, { method: 'PUT', body: { role } });
    load();
  };
  const remove = async (u) => {
    if (!confirm(`Delete ${u.name} and all their content?`)) return;
    await api(`/admin/users/${u._id}`, { method: 'DELETE' });
    load();
  };

  return (
    <>
      <h1>Admin panel</h1>
      {error && <p className="error">{error}</p>}
      {stats && <p className="card">👤 {stats.users} users · 📝 {stats.posts} posts · 💬 {stats.comments} comments</p>}
      <div className="card" style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><Link to={`/profile/${u._id}`}>{u.name}</Link></td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} disabled={u._id === user._id} onChange={(e) => setRole(u._id, e.target.value)}>
                    <option value="reader">reader</option>
                    <option value="author">author</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>{u._id !== user._id && <button className="btn small danger" onClick={() => remove(u)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
