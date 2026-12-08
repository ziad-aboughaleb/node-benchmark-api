import db from "../db/index.js";

export async function getPosts(req, res) {
  const userId = req.query.userId ? Number(req.query.userId) : null;

  if (req.query.userId && Number.isNaN(userId)) {
    return res.json(400, { error: "userId must be a valid number" });
  }

  const posts = userId
    ? db
        .prepare(
          "SELECT id, user_id, title, body, created_at FROM posts WHERE user_id = ?",
        )
        .all(userId)
    : db
        .prepare("SELECT id, user_id, title, body, created_at FROM posts")
        .all();

  res.json(200, posts);
}

export async function createPost(req, res) {
  const { userId, title, body } = req.body;

  if (!userId || !title || !body) {
    return res.json(400, {
      error: "Missing required fields: userId, title, body",
    });
  }

  try {
    const result = db
      .prepare("INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)")
      .run(userId, title, body);

    res.json(201, { id: result.lastInsertRowid });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.json(400, { error: "Invalid userId: user does not exist" });
    }
    throw err;
  }
}
