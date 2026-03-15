const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.id, c.name, c.description, c.class_code, c.created_by, c.created_at
       FROM classes c
       JOIN class_members cm ON cm.class_id = c.id
       WHERE cm.user_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    return res.json({ classes: result.rows });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Name required" });
  }
  try {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const result = await db.query(
      `INSERT INTO classes (name, description, class_code, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, description, class_code, created_by, created_at`,
      [name, description || "", code, req.user.id]
    );
    await db.query(
      "INSERT INTO class_members (class_id, user_id, role) VALUES ($1, $2, 'teacher')",
      [result.rows[0].id, req.user.id]
    );
    return res.json({ class: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/join", auth, async (req, res) => {
  const { classCode } = req.body;
  if (!classCode) {
    return res.status(400).json({ error: "classCode required" });
  }
  try {
    const result = await db.query("SELECT id FROM classes WHERE class_code = $1", [classCode]);
    const classRow = result.rows[0];
    if (!classRow) {
      return res.status(404).json({ error: "Class not found" });
    }
    await db.query(
      `INSERT INTO class_members (class_id, user_id, role)
       VALUES ($1, $2, 'student')
       ON CONFLICT DO NOTHING`,
      [classRow.id, req.user.id]
    );
    return res.json({ classId: classRow.id });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const classResult = await db.query(
      `SELECT c.id, c.name, c.description, c.class_code, c.created_by, c.created_at
       FROM classes c WHERE c.id = $1`,
      [req.params.id]
    );
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    return res.json({ class: classResult.rows[0], role: membership.rows[0].role });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/posts", auth, async (req, res) => {
  const sort = req.query.sort === "top" ? "top" : "new";
  try {
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const orderBy = sort === "top" ? "score DESC" : "p.created_at DESC";
    const result = await db.query(
      `SELECT p.id, p.title, p.body, p.created_at, p.author_id, u.name AS author_name,
              COALESCE(SUM(v.value), 0) AS score
       FROM posts p
       JOIN users u ON u.id = p.author_id
       LEFT JOIN votes v ON v.target_type = 'post' AND v.target_id = p.id
       WHERE p.class_id = $1 AND p.assignment_id IS NULL
       GROUP BY p.id, u.name
       ORDER BY ${orderBy}`,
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
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `INSERT INTO posts (class_id, author_id, title, body)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, body, created_at`,
      [req.params.id, req.user.id, title, body]
    );
    return res.json({ post: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/assignments", auth, async (req, res) => {
  try {
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `SELECT id, class_id, title, description, due_date, created_at
       FROM assignments WHERE class_id = $1 ORDER BY due_date ASC`,
      [req.params.id]
    );
    return res.json({ assignments: result.rows, role: membership.rows[0].role });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/assignments", auth, async (req, res) => {
  const { title, description, dueDate } = req.body;
  if (!title || !dueDate) {
    return res.status(400).json({ error: "Missing fields" });
  }
  try {
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    if (membership.rows[0].role !== "teacher") {
      return res.status(403).json({ error: "Only teachers can add assignments" });
    }
    const result = await db.query(
      `INSERT INTO assignments (class_id, title, description, due_date)
       VALUES ($1, $2, $3, $4)
       RETURNING id, class_id, title, description, due_date, created_at`,
      [req.params.id, title, description || "", dueDate]
    );
    return res.json({ assignment: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/search", auth, async (req, res) => {
  const query = (req.query.query || "").trim();
  if (!query) {
    return res.json({ posts: [] });
  }
  try {
    const membership = await db.query(
      "SELECT role FROM class_members WHERE class_id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!membership.rows.length) {
      return res.status(403).json({ error: "Not a member" });
    }
    const result = await db.query(
      `SELECT p.id, p.title, p.body, p.created_at, u.name AS author_name
       FROM posts p
       JOIN users u ON u.id = p.author_id
       WHERE p.class_id = $1 AND p.assignment_id IS NULL
       AND (p.title ILIKE $2 OR p.body ILIKE $2)
       ORDER BY p.created_at DESC`,
      [req.params.id, `%${query}%`]
    );
    return res.json({ posts: result.rows });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
