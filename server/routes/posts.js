const router = require('express').Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');
const notify = require('../utils/notify');
const { protect, optionalAuth, requireRole } = require('../middleware/auth');

const LIMIT = 10;
const author = { path: 'author', select: 'name bio role' };
const cleanTags = (t) =>
  (Array.isArray(t) ? t : String(t || '').split(','))
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 8);

async function paginate(req, res, filter) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const q = (req.query.q || '').trim();
  if (req.query.tag) filter.tags = String(req.query.tag).toLowerCase();

  let query;
  if (q) {
    filter.$text = { $search: q };
    query = Post.find(filter, { score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
  } else {
    query = Post.find(filter).sort({ createdAt: -1 });
  }
  const total = await Post.countDocuments(filter);
  const posts = await query.skip((page - 1) * LIMIT).limit(LIMIT).populate(author);
  res.json({ posts, total, page, pages: Math.ceil(total / LIMIT) });
}

// public list + text search + tag filter
router.get('/', async (req, res, next) => {
  try {
    await paginate(req, res, { status: 'published' });
  } catch (e) {
    next(e);
  }
});

// personalised feed (posts from authors I follow)
router.get('/feed', protect, async (req, res, next) => {
  try {
    const ids = await Follow.find({ follower: req.user._id }).distinct('following');
    await paginate(req, res, { status: 'published', author: { $in: ids } });
  } catch (e) {
    next(e);
  }
});

// my posts (drafts + published)
router.get('/mine', protect, async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({ updatedAt: -1 });
    res.json({ posts });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate(author);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const mine = req.user && (String(post.author._id) === String(req.user._id) || req.user.role === 'admin');
    if (post.status === 'draft' && !mine) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (e) {
    next(e);
  }
});

router.post('/', protect, requireRole('author', 'admin'), async (req, res, next) => {
  try {
    const { title, content, tags, status } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });
    const post = await Post.create({
      author: req.user._id,
      title,
      content,
      tags: cleanTags(tags),
      status: status === 'published' ? 'published' : 'draft',
    });
    res.status(201).json({ post });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (String(post.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const { title, content, tags, status } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (tags !== undefined) post.tags = cleanTags(tags);
    if (status) post.status = status === 'published' ? 'published' : 'draft';
    await post.save();
    res.json({ post });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (String(post.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post._id })]);
    res.json({ message: 'Post deleted' });
  } catch (e) {
    next(e);
  }
});

// toggle like
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post || post.status !== 'published') return res.status(404).json({ message: 'Post not found' });
    const liked = post.likes.some((id) => String(id) === String(req.user._id));
    if (liked) post.likes.pull(req.user._id);
    else post.likes.addToSet(req.user._id);
    await post.save();

    if (!liked) {
      await notify(req, {
        user: post.author,
        actor: req.user._id,
        type: 'like',
        post: post._id,
        message: `${req.user.name} liked your post "${post.title}"`,
      });
    }
    res.json({ liked: !liked, likes: post.likes });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
