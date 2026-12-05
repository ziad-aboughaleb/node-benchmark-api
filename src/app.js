import findMyWay from "find-my-way";
import { getAllUsers, getUserById, createUser } from "./routes/users.js";
import { getPosts, createPost } from "./routes/posts.js";

const router = findMyWay({ ignoreTrailingSlash: true });

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

async function handleRequest(req, res) {
  const { handler, params } = router.find(req.method, req.url);
  if (handler) {
    try {
      await handler(req, res, params);
    } catch (err) {
      console.error("Handler error:", err);
      sendJson(res, 500, { error: "Internal server error" });
    }
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
}

router.on("GET", "/health", (req, res) => {
  sendJson(res, 200, { status: "ok" });
});

router.on("GET", "/users", getAllUsers);
router.on("GET", "/users/:id", getUserById);
router.on("POST", "/users", createUser);

router.on("GET", "/posts", getPosts);
router.on("POST", "/posts", createPost);

export default handleRequest;
