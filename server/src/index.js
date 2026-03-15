require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const classRoutes = require("./routes/classes");
const assignmentRoutes = require("./routes/assignments");
const postRoutes = require("./routes/posts");
const voteRoutes = require("./routes/votes");
const notificationRoutes = require("./routes/notifications");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/notifications", notificationRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`ClassBoard API running on ${port}`);
});
