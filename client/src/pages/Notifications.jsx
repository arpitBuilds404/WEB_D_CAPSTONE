import { Link } from 'react-router-dom';
import { useNotif } from '../context/NotifContext';

export default function Notifications() {
  const { items, unread, markAllRead } = useNotif();
  return (
    <>
      <div className="row">
        <h1>Notifications</h1>
        {unread > 0 && <button className="btn small" onClick={markAllRead}>Mark all read</button>}
      </div>
      {items.length === 0 && <p className="center">Nothing yet.</p>}
      {items.map((n) => (
        <div key={n._id} className={`card ${n.read ? '' : 'unread'}`}>
          {n.post ? <Link to={`/post/${n.post}`}>{n.message}</Link> : n.message}
          <p className="meta">{new Date(n.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </>
  );
}
