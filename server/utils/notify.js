const Notification = require('../models/Notification');

// Saves a notification and pushes it live through socket.io if available
module.exports = async function notify(req, { user, actor, type, post, message }) {
  if (String(user) === String(actor)) return null;
  const n = await Notification.create({ user, actor, type, post, message });
  const io = req.app.get('io');
  if (io) io.to(String(user)).emit('notification', n);
  return n;
};
