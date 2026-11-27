import { Link } from 'react-router-dom';

export default function PostCard({ post }) {
  return (
    <article className="card">
      <h2><Link to={`/post/${post._id}`}>{post.title}</Link></h2>
      <p className="meta">
        by <Link to={`/profile/${post.author?._id}`}>{post.author?.name}</Link> ·{' '}
        {new Date(post.createdAt).toLocaleDateString()} · ❤️ {post.likes?.length || 0}
      </p>
      <p>{post.content.slice(0, 180)}{post.content.length > 180 ? '…' : ''}</p>
      <div className="tags">
        {post.tags?.map((t) => (
          <Link key={t} to={`/?tag=${t}`} className="tag">#{t}</Link>
        ))}
      </div>
    </article>
  );
}
