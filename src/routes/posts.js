import db from "../db/index.js";

const getPostsByUserStmt = db.prepare(
  "SELECT id, user_id, title, body, created_at FROM posts WHERE user_id = ?",
);
const getAllPostsStmt = db.prepare(
  "SELECT id, user_id, title, body, created_at FROM posts",
);
const insertPostStmt = db.prepare(
  "INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)",
);

export function getPosts(req, res) {
  const userId = req.query.userId ? Number(req.query.userId) : null;

  if (req.query.userId && Number.isNaN(userId)) {
    return res.json(400, { error: "userId must be a valid number" });
  }

  if (userId) {
    const posts = getPostsByUserStmt.all(userId);
    return res.json(200, posts);
  }

  return res.streamJsonArray(getAllPostsStmt.iterate());
}

export function createPost(req, res) {
  const { userId, title, body } = req.body;

  if (!userId || !title || !body) {
    return res.json(400, {
      error: "Missing required fields: userId, title, body",
    });
  }

  try {
    const result = insertPostStmt.run(userId, title, body);
    res.json(201, { id: Number(result.lastInsertRowid) });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.json(400, { error: "Invalid userId: user does not exist" });
    }
    throw err;
  }
}
