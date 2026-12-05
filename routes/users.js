import db from "../db/index.js";
import bcrypt from "bcrypt";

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

export async function getAllUsers(req, res) {
  const stmt = db.prepare("SELECT id, name, email, created_at FROM users");
  const users = stmt.all();
  sendJson(res, 200, users);
}

export async function getUserById(req, res, params) {
  const stmt = db.prepare(
    "SELECT id, name, email, created_at FROM users WHERE id = ?",
  );
  const user = stmt.get(params.id);
  if (!user) {
    sendJson(res, 404, { error: "User not found" });
    return;
  }
  sendJson(res, 200, user);
}

export async function createUser(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON body" });
    return;
  }

  const { name, email, password } = body;

  if (!name || !email || !password) {
    sendJson(res, 400, {
      error: "Missing required fields: name, email, password",
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const stmt = db.prepare(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
  );
  try {
    const result = stmt.run(name, email, passwordHash);
    sendJson(res, 201, { id: result.lastInsertRowid });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      sendJson(res, 400, { error: "Email already exists" });
    } else {
      sendJson(res, 500, { error: "Internal server error" });
    }
  }
}
