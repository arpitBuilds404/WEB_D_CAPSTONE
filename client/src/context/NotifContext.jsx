import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api, API } from '../api';
import { useAuth } from './AuthContext';

const NotifContext = createContext(null);
export const useNotif = () => useContext(NotifContext);

export function NotifProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const d = await api('/notifications');
      setItems(d.notifications);
      setUnread(d.unread);
    } catch (e) {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setUnread(0);
      return;
    }
    refresh();

    let socket;
    let timer;
    if (import.meta.env.VITE_ENABLE_SOCKET === 'true') {
      // Live notifications through socket.io
      socket = io(API, { auth: { token: localStorage.getItem('token') } });
      socket.on('notification', (n) => {
        setItems((prev) => [n, ...prev]);
        setUnread((u) => u + 1);
        setToast(n.message);
        setTimeout(() => setToast(null), 4000);
      });
    } else {
      // Fallback for serverless hosting (no websockets): poll every 30s
      timer = setInterval(refresh, 30000);
    }
    return () => {
      if (socket) socket.disconnect();
      if (timer) clearInterval(timer);
    };
  }, [user, refresh]);

  const markAllRead = async () => {
    await api('/notifications/read-all', { method: 'PUT' });
    setItems((p) => p.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  return (
    <NotifContext.Provider value={{ items, unread, markAllRead, refresh }}>
      {children}
      {toast && <div className="toast">🔔 {toast}</div>}
    </NotifContext.Provider>
  );
}
