const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const { authMiddleware: auth } = require('../middleware/authMiddleware');
const { check, validationResult } = require('express-validator');

// @route   GET api/comments/:movieSlug
// @desc    Get all comments for a movie
router.get('/:movieSlug', async (req, res) => {
  try {
    const comments = await Comment.find({ movieSlug: req.params.movieSlug })
      .populate('user', 'username')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/comments
// @desc    Add a comment
router.post(
  '/',
  [
    auth,
    [
      check('movieSlug', 'Movie slug is required').not().isEmpty(),
      check('content', 'Content is required').not().isEmpty(),
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { movieSlug, content, rating } = req.body;

    try {
      const newComment = new Comment({
        movieSlug,
        content,
        rating,
        user: req.user.id,
      });

      const comment = await newComment.save();
      
      // Trả về comment kèm thông tin user để hiển thị ngay
      const populatedComment = await Comment.findById(comment._id).populate('user', 'username');
      
      res.json(populatedComment);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);

// @route   DELETE api/comments/:id
// @desc    Delete a comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ msg: 'Comment not found' });
    }

    // Check user
    if (comment.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    await comment.remove();

    res.json({ msg: 'Comment removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
