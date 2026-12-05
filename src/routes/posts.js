import db from "../db/index.js";

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function parseQuery(url) {
  const queryStart = url.indexOf("?");
  if (queryStart === -1) return {};
  const queryString = url.slice(queryStart + 1);
  const params = new URLSearchParams(queryString);
  const result = {};
  for (const [key, value] of params) {
    result[key] = value;
  }
  return result;
}

export async function getPosts(req, res) {
  const query = parseQuery(req.url);
  const userId = query.userId ? parseInt(query.userId, 10) : null;

  let stmt;
  let posts;

  if (userId) {
    stmt = db.prepare(
      "SELECT id, user_id, title, body, created_at FROM posts WHERE user_id = ?",
    );
    posts = stmt.all(userId);
  } else {
    stmt = db.prepare("SELECT id, user_id, title, body, created_at FROM posts");
    posts = stmt.all();
  }

  sendJson(res, 200, posts);
}

export async function createPost(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON body" });
    return;
  }

  const { userId, title, body: postBody } = body;

  if (!userId || !title || !postBody) {
    sendJson(res, 400, {
      error: "Missing required fields: userId, title, body",
    });
    return;
  }

  const stmt = db.prepare(
    "INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)",
  );
  const result = stmt.run(userId, title, postBody);
  sendJson(res, 201, { id: result.lastInsertRowid });
}
