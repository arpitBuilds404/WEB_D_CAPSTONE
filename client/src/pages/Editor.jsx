import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

export default function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '', status: 'draft' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api(`/posts/${id}`)
      .then((d) => setForm({ title: d.post.title, content: d.post.content, tags: d.post.tags.join(', '), status: d.post.status }))
      .catch((e) => setError(e.message));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const d = await api(id ? `/posts/${id}` : '/posts', { method: id ? 'PUT' : 'POST', body: form });
      nav(`/post/${d.post._id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h1>{id ? 'Edit post' : 'New post'}</h1>
      {error && <p className="error">{error}</p>}
      <input placeholder="Title" value={form.title} onChange={set('title')} required maxLength={150} />
      <textarea placeholder="Write your story..." rows={14} value={form.content} onChange={set('content')} required />
      <input placeholder="Tags (comma separated)" value={form.tags} onChange={set('tags')} />
      <select value={form.status} onChange={set('status')}>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
      </select>
      <button className="btn">Save</button>
    </form>
  );
}
