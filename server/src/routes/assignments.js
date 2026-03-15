const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/:id", auth, async (req, res) => {
  try {
    const assignment = await db.query(
      `SELECT a.id, a.class_id, a.title, a.description, a.due_date, a.created_at, c.name AS class_name
       FROM assignments a
       JOIN classes c ON c.id = a.class_id
       WHERE a.id = $1`,
      [req.params.id]
    );
    if (!assignment.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [assignment.rows[0].class_id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    return res.json({ assignment: assignment.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/posts", auth, async (req, res) => {
  try {
    const assignment = await db.query("SELECT class_id FROM assignments WHERE id = $1", [req.params.id]);
    if (!assignment.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [assignment.rows[0].class_id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `SELECT p.id, p.title, p.body, p.created_at, u.name AS author_name,
              COALESCE(SUM(v.value), 0) AS score
       FROM posts p
       JOIN users u ON u.id = p.author_id
       LEFT JOIN votes v ON v.target_type = 'post' AND v.target_id = p.id
       WHERE p.assignment_id = $1
       GROUP BY p.id, u.name
       ORDER BY p.created_at DESC`,
      [req.params.id]
    );
    return res.json({ posts: result.rows });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/posts", auth, async (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: "Missing fields" });
  }
  try {
    const assignment = await db.query("SELECT class_id FROM assignments WHERE id = $1", [req.params.id]);
    if (!assignment.rows.length) {
      return res.status(404).json({ error: "Not found" });
    }
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [assignment.rows[0].class_id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `INSERT INTO posts (class_id, assignment_id, author_id, title, body)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, body, created_at`,
      [assignment.rows[0].class_id, req.params.id, req.user.id, title, body]
    );
    return res.json({ post: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
