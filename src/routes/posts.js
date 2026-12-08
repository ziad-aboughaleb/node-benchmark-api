import db from "../db/index.js";
import { responseCache } from "../cache.js";
import { enqueueWrite } from "../db/write-batcher.js";

const getPostsByUserStmt = db.prepare(
  "SELECT id, user_id, title, body, created_at FROM posts WHERE user_id = ?",
);
const getAllPostsStmt = db.prepare(
  "SELECT id, user_id, title, body, created_at FROM posts",
);
const insertPostStmt = db.prepare(`
  INSERT INTO posts (user_id, title, body)
  VALUES (?, ?, ?)
  RETURNING id, user_id, title, body, created_at
`);

export function getPosts(req, res) {
  const userId = req.query.userId ? Number(req.query.userId) : null;

  if (req.query.userId && Number.isNaN(userId)) {
    return res.json(400, { error: "userId must be a valid number" });
  }

  if (userId) {
    const cacheKey = `posts:user:${userId}`;
    const cached = responseCache.get(cacheKey);
    if (cached) {
      return res.sendBuffer(200, cached);
    }

    const posts = getPostsByUserStmt.all(userId);
    const buf = responseCache.setJson(cacheKey, posts);
    return res.sendBuffer(200, buf);
  }

  return res.streamJsonArray(getAllPostsStmt.iterate());
}

export async function createPost(req, res) {
  const { userId, title, body } = req.body;

  if (!userId || !title || !body) {
    return res.json(400, {
      error: "Missing required fields: userId, title, body",
    });
  }

  try {
    const post = await enqueueWrite(() =>
      insertPostStmt.get(userId, title, body),
    );
    responseCache.delete(`posts:user:${userId}`);
    return res.json(201, post);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.json(400, { error: "Invalid userId: user does not exist" });
    }
    throw err;
  }
}
