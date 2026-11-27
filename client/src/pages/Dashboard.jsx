import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/posts/mine').then((d) => setPosts(d.posts)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const toggle = async (p) => {
    await api(`/posts/${p._id}`, { method: 'PUT', body: { status: p.status === 'draft' ? 'published' : 'draft' } });
    load();
  };
  const remove = async (p) => {
    if (!confirm(`Delete "${p.title}"?`)) return;
    await api(`/posts/${p._id}`, { method: 'DELETE' });
    load();
  };

  return (
    <>
      <div className="row">
        <h1>My posts</h1>
        <Link to="/write" className="btn">+ New post</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {posts.length === 0 && <p className="center">You haven't written anything yet.</p>}
      {posts.map((p) => (
        <div className="card row" key={p._id}>
          <div>
            <Link to={`/post/${p._id}`}><b>{p.title}</b></Link>
            <p className="meta"><span className="tag">{p.status}</span> ❤️ {p.likes.length} · {new Date(p.updatedAt).toLocaleDateString()}</p>
          </div>
          <div className="actions">
            <button className="btn small" onClick={() => toggle(p)}>{p.status === 'draft' ? 'Publish' : 'Unpublish'}</button>
            <Link to={`/edit/${p._id}`} className="btn small">Edit</Link>
            <button className="btn small danger" onClick={() => remove(p)}>Delete</button>
          </div>
        </div>
      ))}
    </>
  );
}
