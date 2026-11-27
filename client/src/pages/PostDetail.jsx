import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Comments from '../components/Comments';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/posts/${id}`).then((d) => setPost(d.post)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error center">{error}</p>;
  if (!post) return <p className="center">Loading...</p>;

  const liked = user && post.likes.includes(user._id);
  const mine = user && (user._id === post.author._id || user.role === 'admin');

  const like = async () => {
    if (!user) return nav('/login');
    const d = await api(`/posts/${id}/like`, { method: 'POST' });
    setPost({ ...post, likes: d.likes });
  };
  const remove = async () => {
    if (!confirm('Delete this post?')) return;
    await api(`/posts/${id}`, { method: 'DELETE' });
    nav('/');
  };

  return (
    <article className="card">
      {post.status === 'draft' && <span className="tag">DRAFT</span>}
      <h1>{post.title}</h1>
      <p className="meta">
        by <Link to={`/profile/${post.author._id}`}>{post.author.name}</Link> · {new Date(post.createdAt).toLocaleDateString()}
      </p>
      <div className="tags">{post.tags.map((t) => <Link key={t} to={`/?tag=${t}`} className="tag">#{t}</Link>)}</div>
      <div className="content">{post.content}</div>
      <div className="actions">
        <button className={`btn small ${liked ? 'liked' : ''}`} onClick={like}>{liked ? '❤️' : '🤍'} {post.likes.length}</button>
        {mine && <Link className="btn small" to={`/edit/${post._id}`}>Edit</Link>}
        {mine && <button className="btn small danger" onClick={remove}>Delete</button>}
      </div>
      <hr />
      {post.status === 'published' && <Comments postId={post._id} postAuthor={post.author._id} />}
    </article>
  );
}
