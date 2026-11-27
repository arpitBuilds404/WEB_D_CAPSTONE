const router = require('express').Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const notify = require('../utils/notify');
const { protect } = require('../middleware/auth');

// flat list - client builds the nested tree from `parent`
router.get('/posts/:postId/comments', async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .sort({ createdAt: 1 })
      .populate('author', 'name role');
    res.json({ comments });
  } catch (e) {
    next(e);
  }
});

router.post('/posts/:postId/comments', protect, async (req, res, next) => {
  try {
    const { content, parent } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ message: 'Comment cannot be empty' });
    const post = await Post.findById(req.params.postId);
    if (!post || post.status !== 'published') return res.status(404).json({ message: 'Post not found' });

    let parentDoc = null;
    if (parent) {
      parentDoc = await Comment.findOne({ _id: parent, post: post._id });
      if (!parentDoc) return res.status(400).json({ message: 'Parent comment not found' });
    }

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content,
      parent: parentDoc ? parentDoc._id : null,
    });

    await notify(req, {
      user: post.author,
      actor: req.user._id,
      type: 'comment',
      post: post._id,
      message: `${req.user.name} commented on your post "${post.title}"`,
    });
    if (parentDoc && String(parentDoc.author) !== String(post.author)) {
      await notify(req, {
        user: parentDoc.author,
        actor: req.user._id,
        type: 'reply',
        post: post._id,
        message: `${req.user.name} replied to your comment`,
      });
    }

    await comment.populate('author', 'name role');
    res.status(201).json({ comment });
  } catch (e) {
    next(e);
  }
});

async function removeTree(id) {
  const children = await Comment.find({ parent: id }).select('_id');
  for (const c of children) await removeTree(c._id);
  await Comment.deleteOne({ _id: id });
}

router.delete('/comments/:id', protect, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    const post = await Post.findById(comment.post);
    const allowed =
      String(comment.author) === String(req.user._id) ||
      req.user.role === 'admin' ||
      (post && String(post.author) === String(req.user._id));
    if (!allowed) return res.status(403).json({ message: 'Not allowed' });
    await removeTree(comment._id);
    res.json({ message: 'Comment deleted' });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
