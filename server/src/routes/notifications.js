const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT n.id, n.type, n.is_read, n.created_at, n.source_comment_id, n.source_post_id,
              c.body AS comment_body, p.title AS post_title
       FROM notifications n
       LEFT JOIN comments c ON c.id = n.source_comment_id
       LEFT JOIN posts p ON p.id = n.source_post_id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC`,
      [req.user.id]
    );
    return res.json({ notifications: result.rows });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/read", auth, async (req, res) => {
  const { notificationId } = req.body;
  if (!notificationId) {
    return res.status(400).json({ error: "notificationId required" });
  }
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2",
      [notificationId, req.user.id]
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
