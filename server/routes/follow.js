const router = require('express').Router();
const Follow = require('../models/Follow');
const User = require('../models/User');
const notify = require('../utils/notify');
const { protect } = require('../middleware/auth');

// toggle follow / unfollow
router.post('/:id', protect, async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: "You can't follow yourself" });
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const existing = await Follow.findOneAndDelete({ follower: req.user._id, following: target._id });
    if (existing) return res.json({ following: false });

    await Follow.create({ follower: req.user._id, following: target._id });
    await notify(req, {
      user: target._id,
      actor: req.user._id,
      type: 'follow',
      message: `${req.user.name} started following you`,
    });
    res.json({ following: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
