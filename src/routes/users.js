import db from "../db/index.js";
import bcrypt from "bcrypt";

export async function getAllUsers(_req, res) {
  const users = db
    .prepare("SELECT id, name, email, created_at FROM users")
    .all();
  res.json(200, users);
}

export async function getUserById(_req, res, params) {
  const user = db
    .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
    .get(params.id);

  if (!user) {
    return res.json(404, { error: "User not found" });
  }
  res.json(200, user);
}

export async function createUser(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json(400, {
      error: "Missing required fields: name, email, password",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = db
      .prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)")
      .run(name, email, passwordHash);

    res.json(201, { id: result.lastInsertRowid });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.json(409, { error: "Email already exists" });
    }
    throw err; // Caught by app.js global 500 handler
  }
}
