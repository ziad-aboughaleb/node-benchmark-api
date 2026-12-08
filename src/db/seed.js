import db from "./index.js";

const DUMMY_PASSWORD_HASH =
  "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S";

const USER_COUNT = 10_000;
const POST_COUNT = 50_000;

console.log("Resetting tables...");
db.exec(`
  PRAGMA foreign_keys = OFF;
  DELETE FROM posts;
  DELETE FROM users;
  DELETE FROM sqlite_sequence WHERE name IN ('users', 'posts');
  PRAGMA foreign_keys = ON;
`);

console.log(`Seeding ${USER_COUNT.toLocaleString()} users...`);
const insertUser = db.prepare(
  "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
);

const seedUsers = db.transaction((count) => {
  for (let i = 1; i <= count; i++) {
    insertUser.run(`User ${i}`, `user${i}@example.com`, DUMMY_PASSWORD_HASH);
  }
});
seedUsers(USER_COUNT);

console.log(`Seeding ${POST_COUNT.toLocaleString()} posts...`);
const insertPost = db.prepare(
  "INSERT INTO posts (user_id, title, body) VALUES (?, ?, ?)",
);

const seedPosts = db.transaction((count, userCount) => {
  for (let i = 1; i <= count; i++) {
    const userId = ((i - 1) % userCount) + 1;
    insertPost.run(
      userId,
      `Post ${i} Title`,
      `This is the body content for post ${i}.`,
    );
  }
});
seedPosts(POST_COUNT, USER_COUNT);

const userTotal = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
const postTotal = db.prepare("SELECT COUNT(*) as c FROM posts").get().c;

console.log(`Seeding complete. Users: ${userTotal}, Posts: ${postTotal}`);
db.close();
