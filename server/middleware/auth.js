const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function load(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    return await User.findById(payload.id);
  } catch (e) {
    return null;
  }
}

exports.protect = async (req, res, next) => {
  const user = await load(req);
  if (!user) return res.status(401).json({ message: 'Not authorised, please log in' });
  req.user = user;
  next();
};

exports.optionalAuth = async (req, res, next) => {
  req.user = await load(req);
  next();
};

exports.requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to do this' });
    }
    next();
  };
