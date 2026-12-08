import cluster from "node:cluster";
import { availableParallelism } from "node:os";
import { createServer } from "node:http";

const PORT = 3000;
const NUM_WORKERS = Math.min(availableParallelism(), 4);

if (cluster.isPrimary) {
  console.log(`Primary ${process.pid} forking ${NUM_WORKERS} workers...`);
  for (let i = 0; i < NUM_WORKERS; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker, code, signal) => {
    if (!worker.exitedAfterDisconnect) {
      console.error(
        `Worker ${worker.process.pid} died (${signal || code}), restarting...`,
      );
      cluster.fork();
    }
  });
} else {
  const { default: handleRequest } = await import("./app.js");
  const server = createServer(handleRequest);

  server.listen(PORT, () => {
    console.log(`Worker ${process.pid} listening on http://localhost:${PORT}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use`);
    } else {
      console.error("Server error:", err);
    }
    process.exit(1);
  });
}
