import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'reader' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      nav('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h1>Create account</h1>
      {error && <p className="error">{error}</p>}
      <input placeholder="Name" value={form.name} onChange={set('name')} required />
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
      <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} minLength={6} required />
      <select value={form.role} onChange={set('role')}>
        <option value="reader">Reader – read, like, comment, follow</option>
        <option value="author">Author – also write posts</option>
      </select>
      <button className="btn">Sign up</button>
      <p className="meta">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
