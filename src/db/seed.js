import db from "./index.js";

const DUMMY_PASSWORD_HASH =
  "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S";

console.log("Dropping existing tables...");
db.exec("DROP TABLE IF EXISTS posts; DROP TABLE IF EXISTS users;");

console.log("Recreating tables...");
db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log("Seeding 10,000 users...");
const insertUser = db.prepare(
  "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
);

const userSeed = db.transaction(() => {
  for (let i = 1; i <= 10000; i++) {
    insertUser.run(`User ${i}`, `user${i}@example.com`, DUMMY_PASSWORD_HASH);
  }
});
userSeed();

console.log("Seeding 50,000 posts...");
const insertPost = db.prepare(
  "INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)",
);

const postSeed = db.transaction(() => {
  for (let i = 1; i <= 50000; i++) {
    const userId = Math.floor(Math.random() * 10000) + 1;
    insertPost.run(
      userId,
      `Post ${i} Title`,
      `This is the body content for post ${i}.`,
    );
  }
});
postSeed();

console.log("Seeding complete.");
console.log(`Users: ${db.prepare("SELECT COUNT(*) as c FROM users").get().c}`);
console.log(`Posts: ${db.prepare("SELECT COUNT(*) as c FROM posts").get().c}`);

console.log("Closing database connection...");
db.close();
