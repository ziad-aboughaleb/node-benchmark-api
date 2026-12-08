import findMyWay from "find-my-way";
import { getAllUsers, getUserById, createUser } from "./routes/users.js";
import { getPosts, createPost } from "./routes/posts.js";

const router = findMyWay({ ignoreTrailingSlash: true });
const MAX_BODY_SIZE = 1024 * 1024; // 1MB

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_SIZE) {
        req.destroy();
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        return;
      }
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

async function handleRequest(req, res) {
  // Attach res.json helper globally
  res.json = (statusCode, data) => {
    if (res.headersSent) return;
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };

  // Match route first (avoids parsing bodies for 404s)
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  req.query = Object.fromEntries(url.searchParams);

  const match = router.find(req.method, url.pathname);

  if (!match) {
    return res.json(404, { error: "Not found" });
  }

  // Parse JSON body globally for write methods
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    try {
      req.body = await parseBody(req);
    } catch (err) {
      return res.json(err.status || 400, { error: err.message });
    }
  } else {
    req.body = {};
  }

  // Execute handler
  try {
    await match.handler(req, res, match.params);
  } catch (err) {
    console.error("Handler error:", err);
    res.json(500, { error: "Internal server error" });
  }
}

router.on("GET", "/health", (_req, res) => res.json(200, { status: "ok" }));

router.on("GET", "/users", getAllUsers);
router.on("GET", "/users/:id", getUserById);
router.on("POST", "/users", createUser);

router.on("GET", "/posts", getPosts);
router.on("POST", "/posts", createPost);

export default handleRequest;
