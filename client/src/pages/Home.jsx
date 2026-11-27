import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import PostCard from '../components/PostCard';

export default function Home({ feed = false }) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const tag = params.get('tag') || '';
  const [search, setSearch] = useState(q);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ posts: [], pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => setPage(1), [q, tag, feed]);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page });
    if (q) qs.set('q', q);
    if (tag) qs.set('tag', tag);
    api(`/posts${feed ? '/feed' : ''}?${qs}`)
      .then((d) => { setData(d); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, tag, page, feed]);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (search.trim()) next.q = search.trim();
    setParams(next);
  };

  return (
    <>
      <h1>{feed ? 'My Feed' : 'Latest posts'}</h1>
      <form onSubmit={submit} className="searchbar">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or content..." />
        <button className="btn">Search</button>
      </form>
      {tag && <p className="meta">Filtering by <span className="tag">#{tag}</span> <button className="link" onClick={() => setParams({})}>clear</button></p>}
      {loading && <p className="center">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && data.posts.length === 0 && (
        <p className="center">{feed ? 'Follow some authors to fill your feed.' : 'No posts found.'}</p>
      )}
      {data.posts.map((p) => <PostCard key={p._id} post={p} />)}
      {data.pages > 1 && (
        <div className="pager">
          <button className="btn small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn small" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
