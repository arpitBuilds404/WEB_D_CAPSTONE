const router = require('express').Router();
const User = require('../models/User');
const sign = require('../utils/token');
const { protect } = require('../middleware/auth');

const out = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, bio: u.bio });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: 'Email already registered' });

    let assigned = role === 'author' ? 'author' : 'reader'; // users can never self-assign admin
    if (process.env.ADMIN_EMAIL && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()) assigned = 'admin';

    const user = await User.create({ name, email, password, role: assigned });
    res.status(201).json({ token: sign(user._id), user: out(user) });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: sign(user._id), user: out(user) });
  } catch (e) {
    next(e);
  }
});

router.get('/me', protect, (req, res) => res.json({ user: out(req.user) }));

module.exports = router;
