import db from "../db/index.js";
import bcrypt from "bcrypt";
import { responseCache } from "../cache.js";
import { enqueueWrite } from "../db/write-batcher.js";

const BCRYPT_ROUNDS = 10;
const MAX_IN_FLIGHT_HASHES = 85;
let inFlightHashes = 0;

const getAllUsersStmt = db.prepare(
  "SELECT id, name, email, created_at FROM users",
);
const getUserByIdStmt = db.prepare(
  "SELECT id, name, email, created_at FROM users WHERE id = ?",
);
const checkEmailStmt = db.prepare("SELECT 1 FROM users WHERE email = ?");
const insertUserStmt = db.prepare(
  "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
);

export function getAllUsers(_req, res) {
  const cached = responseCache.get("users:all");
  if (cached) {
    return res.sendBuffer(200, cached);
  }

  return res.streamJsonArray(getAllUsersStmt.iterate(), {
    onComplete: (buf) => responseCache.setBuffer("users:all", buf),
  });
}

export function getUserById(_req, res, params) {
  const cacheKey = `user:${params.id}`;
  const cached = responseCache.get(cacheKey);
  if (cached) {
    return res.sendBuffer(200, cached);
  }

  const user = getUserByIdStmt.get(params.id);

  if (!user) {
    return res.json(404, { error: "User not found" });
  }

  const buf = responseCache.setJson(cacheKey, user);
  return res.sendBuffer(200, buf);
}

export async function createUser(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json(400, {
      error: "Missing required fields: name, email, password",
    });
  }

  if (checkEmailStmt.get(email)) {
    return res.json(409, { error: "Email already exists" });
  }

  if (inFlightHashes >= MAX_IN_FLIGHT_HASHES) {
    res.writeHead(503, {
      "Content-Type": "application/json",
      "Retry-After": "1",
    });
    res.end(JSON.stringify({ error: "Server busy, please retry" }));
    return;
  }

  inFlightHashes++;
  let passwordHash;
  try {
    passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  } finally {
    inFlightHashes--;
  }

  try {
    const result = await enqueueWrite(() =>
      insertUserStmt.run(name, email, passwordHash),
    );
    responseCache.delete("users:all");

    return res.json(201, { id: Number(result.lastInsertRowid) });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.json(409, { error: "Email already exists" });
    }
    throw err;
  }
}
