const router = require('express').Router();
const User = require('../models/User');
const Post = require('../models/Post');
const Follow = require('../models/Follow');
const { protect, optionalAuth } = require('../middleware/auth');

// update my profile
router.put('/me', protect, async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    if (name) req.user.name = name;
    if (bio !== undefined) req.user.bio = bio;
    await req.user.save();
    const u = req.user;
    res.json({ user: { _id: u._id, name: u.name, email: u.email, role: u.role, bio: u.bio } });
  } catch (e) {
    next(e);
  }
});

// author profile
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name bio role createdAt');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const [followers, following, posts, isFollowing] = await Promise.all([
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
      Post.find({ author: user._id, status: 'published' }).sort({ createdAt: -1 }).populate('author', 'name'),
      req.user ? Follow.exists({ follower: req.user._id, following: user._id }) : null,
    ]);
    res.json({ user, followers, following, posts, isFollowing: !!isFollowing });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
