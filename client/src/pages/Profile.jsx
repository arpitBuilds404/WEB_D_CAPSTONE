import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

export default function Profile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });

  const load = () =>
    api(`/users/${id}`).then((d) => { setData(d); setForm({ name: d.user.name, bio: d.user.bio || '' }); }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  if (error) return <p className="error center">{error}</p>;
  if (!data) return <p className="center">Loading...</p>;

  const own = user && user._id === id;

  const follow = async () => {
    if (!user) return nav('/login');
    await api(`/follow/${id}`, { method: 'POST' });
    load();
  };
  const save = async () => {
    const d = await api('/users/me', { method: 'PUT', body: form });
    setUser(d.user);
    setEditing(false);
    load();
  };

  return (
    <>
      <div className="card">
        {editing ? (
          <div className="form">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={300} />
            <div className="actions"><button className="btn small" onClick={save}>Save</button><button className="btn small" onClick={() => setEditing(false)}>Cancel</button></div>
          </div>
        ) : (
          <>
            <h1>{data.user.name} <span className="tag">{data.user.role}</span></h1>
            <p>{data.user.bio || <i>No bio yet.</i>}</p>
            <p className="meta"><b>{data.followers}</b> followers · <b>{data.following}</b> following · <b>{data.posts.length}</b> posts</p>
            {own ? (
              <button className="btn small" onClick={() => setEditing(true)}>Edit profile</button>
            ) : (
              <button className={`btn small ${data.isFollowing ? 'liked' : ''}`} onClick={follow}>{data.isFollowing ? 'Following ✓' : 'Follow'}</button>
            )}
          </>
        )}
      </div>
      <h2>Posts</h2>
      {data.posts.length === 0 && <p className="center">No published posts.</p>}
      {data.posts.map((p) => <PostCard key={p._id} post={p} />)}
    </>
  );
}
