const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  const { targetType, targetId, value } = req.body;
  if (!targetType || !targetId || ![1, -1, 0].includes(value)) {
    return res.status(400).json({ error: "Invalid vote" });
  }
  if (!['post', 'comment'].includes(targetType)) {
    return res.status(400).json({ error: "Invalid target" });
  }
  try {
    if (value === 0) {
      await db.query(
        "DELETE FROM votes WHERE user_id = $1 AND target_type = $2 AND target_id = $3",
        [req.user.id, targetType, targetId]
      );
      return res.json({ ok: true });
    }
    await db.query(
      `INSERT INTO votes (user_id, target_type, target_id, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, target_type, target_id)
       DO UPDATE SET value = EXCLUDED.value`,
      [req.user.id, targetType, targetId, value]
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
