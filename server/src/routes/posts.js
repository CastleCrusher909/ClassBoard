const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/:id/comments", auth, async (req, res) => {
  try {
    const post = await db.query("SELECT class_id FROM posts WHERE id = $1", [req.params.id]);
    if (!post.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [post.rows[0].class_id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `SELECT c.id, c.post_id, c.parent_comment_id, c.body, c.created_at, c.author_id,
              u.name AS author_name, COALESCE(SUM(v.value), 0) AS score
       FROM comments c
       JOIN users u ON u.id = c.author_id
       LEFT JOIN votes v ON v.target_type = 'comment' AND v.target_id = c.id
       WHERE c.post_id = $1
       GROUP BY c.id, u.name
       ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    return res.json({ comments: result.rows });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/comments", auth, async (req, res) => {
  const { body, parentCommentId } = req.body;
  if (!body) {
    return res.status(400).json({ error: "Missing body" });
  }
  try {
    const post = await db.query("SELECT class_id FROM posts WHERE id = $1", [req.params.id]);
    if (!post.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [post.rows[0].class_id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `INSERT INTO comments (post_id, parent_comment_id, author_id, body)
       VALUES ($1, $2, $3, $4)
       RETURNING id, post_id, parent_comment_id, body, created_at`,
      [req.params.id, parentCommentId || null, req.user.id, body]
    );

    if (parentCommentId) {
      const parent = await db.query(
        "SELECT author_id FROM comments WHERE id = $1",
        [parentCommentId]
      );
      if (parent.rows.length && parent.rows[0].author_id !== req.user.id) {
        await db.query(
          `INSERT INTO notifications (user_id, type, source_comment_id, source_post_id)
           VALUES ($1, 'reply', $2, $3)`,
          [parent.rows[0].author_id, parentCommentId, req.params.id]
        );
      }
    }

    return res.json({ comment: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
