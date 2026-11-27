import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function CommentForm({ postId, parent, onDone, placeholder }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const submit = async () => {
    try {
      const d = await api(`/posts/${postId}/comments`, { method: 'POST', body: { content: text, parent } });
      setText('');
      setErr('');
      onDone(d.comment);
    } catch (e) {
      setErr(e.message);
    }
  };
  return (
    <div className="comment-form">
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} rows={2} />
      {err && <p className="error">{err}</p>}
      <button className="btn small" onClick={submit} disabled={!text.trim()}>Post</button>
    </div>
  );
}

function Node({ node, tree, postId, postAuthor, onAdd, onDelete }) {
  const { user } = useAuth();
  const [replying, setReplying] = useState(false);
  const canDelete = user && (user._id === node.author?._id || user.role === 'admin' || user._id === postAuthor);

  return (
    <div className="comment">
      <p className="meta">
        <Link to={`/profile/${node.author?._id}`}><b>{node.author?.name}</b></Link> ·{' '}
        {new Date(node.createdAt).toLocaleString()}
      </p>
      <p>{node.content}</p>
      <div className="actions">
        {user && <button className="link" onClick={() => setReplying(!replying)}>Reply</button>}
        {canDelete && <button className="link danger" onClick={() => onDelete(node._id)}>Delete</button>}
      </div>
      {replying && (
        <CommentForm
          postId={postId}
          parent={node._id}
          placeholder="Write a reply..."
          onDone={(c) => { onAdd(c); setReplying(false); }}
        />
      )}
      {(tree[node._id] || []).map((child) => (
        <div className="nested" key={child._id}>
          <Node node={child} tree={tree} postId={postId} postAuthor={postAuthor} onAdd={onAdd} onDelete={onDelete} />
        </div>
      ))}
    </div>
  );
}

export default function Comments({ postId, postAuthor }) {
  const { user } = useAuth();
  const [list, setList] = useState([]);

  useEffect(() => {
    api(`/posts/${postId}/comments`).then((d) => setList(d.comments)).catch(() => {});
  }, [postId]);

  // build tree: parentId -> children
  const tree = {};
  list.forEach((c) => {
    const key = c.parent || 'root';
    (tree[key] = tree[key] || []).push(c);
  });

  const remove = async (id) => {
    if (!confirm('Delete this comment (and its replies)?')) return;
    await api(`/comments/${id}`, { method: 'DELETE' });
    const gone = new Set([id]);
    let changed = true;
    while (changed) {
      changed = false;
      list.forEach((c) => {
        if (c.parent && gone.has(c.parent) && !gone.has(c._id)) { gone.add(c._id); changed = true; }
      });
    }
    setList((p) => p.filter((c) => !gone.has(c._id)));
  };

  return (
    <section>
      <h3>Comments ({list.length})</h3>
      {user ? (
        <CommentForm postId={postId} parent={null} placeholder="Share your thoughts..." onDone={(c) => setList((p) => [...p, c])} />
      ) : (
        <p className="meta"><Link to="/login">Log in</Link> to comment.</p>
      )}
      {(tree.root || []).map((n) => (
        <Node key={n._id} node={n} tree={tree} postId={postId} postAuthor={postAuthor} onAdd={(c) => setList((p) => [...p, c])} onDelete={remove} />
      ))}
    </section>
  );
}
