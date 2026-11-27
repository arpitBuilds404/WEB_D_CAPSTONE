const router = require('express').Router();
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');
const Notification = require('../models/Notification');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('admin'));

router.get('/stats', async (req, res, next) => {
  try {
    const [users, posts, comments] = await Promise.all([User.countDocuments(), Post.countDocuments(), Comment.countDocuments()]);
    res.json({ users, posts, comments });
  } catch (e) {
    next(e);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    res.json({ users: await User.find().sort({ createdAt: -1 }).select('name email role createdAt') });
  } catch (e) {
    next(e);
  }
});

router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['reader', 'author', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('name email role');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: "You can't delete yourself" });
    const id = req.params.id;
    const postIds = await Post.find({ author: id }).distinct('_id');
    await Promise.all([
      User.deleteOne({ _id: id }),
      Post.deleteMany({ author: id }),
      Comment.deleteMany({ $or: [{ author: id }, { post: { $in: postIds } }] }),
      Follow.deleteMany({ $or: [{ follower: id }, { following: id }] }),
      Notification.deleteMany({ $or: [{ user: id }, { actor: id }] }),
    ]);
    res.json({ message: 'User and related data deleted' });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
