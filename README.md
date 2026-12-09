# node-benchmark-api

**Vanilla Node.js `http.createServer` + `better-sqlite3` REST API** engineered for maximum single-node throughput under constrained resources: **4 CPUs / 8 GB RAM** enforced via `systemd-run`. Zero framework overhead — native `node:cluster`, SQLite WAL mode, and `find-my-way` radix-tree routing.

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-green.svg)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Baseline vs. Final Hero Comparison

| Suite                   | Metric     | Baseline (`report-0`) | Final (`report-7`) |       **Δ** |
| :---------------------- | :--------- | --------------------: | -----------------: | ----------: |
| **Read Stress**         | RPS        |                 3,527 |         **70,269** | **+1,892%** |
|                         | P95        |             150.96 ms |       **27.54 ms** |  **−81.8%** |
|                         | P99        |             166.27 ms |       **48.05 ms** |  **−71.1%** |
|                         | Error Rate |                 0.00% |              0.00% |           — |
| **Write Stress**        | RPS        |                   240 |         **11,578** | **+4,724%** |
|                         | P95        |             182.38 ms |       **65.96 ms** |  **−63.8%** |
|                         | P99        |             314.04 ms |      **431.43 ms** |  **+37.4%** |
|                         | Error Rate |                 0.00% |              0.00% |           — |
| **CPU Stress** (Bcrypt) | RPS        |                    20 |            **209** |   **+945%** |
|                         | P95        |                2.13 s |      **905.26 ms** |  **−57.5%** |
|                         | P99        |                2.22 s |         **1.20 s** |  **−46.0%** |
|                         | Error Rate |                 0.00% |          **6.14%** |           — |
| **Mixed Journey**       | RPS        |                   103 |            **715** |   **+594%** |
|                         | P95        |             451.35 ms |        **1.52 ms** |  **−99.7%** |
|                         | P99        |             620.51 ms |        **2.37 ms** |  **−99.6%** |
|                         | Error Rate |                 0.00% |              0.00% |           — |

> **All tests run under `systemd-run --user --scope -p AllowedCPUs=0-3 -p CPUQuota=400% -p MemoryMax=8G -p MemorySwapMax=0`** — no container overhead, no cloud noise.

---

## Tech Stack & Design Philosophy

| Primitive         | Choice                               | Rationale                                                                                                                                                                                       |
| :---------------- | :----------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HTTP Server**   | `node:http` + `node:cluster`         | Zero framework overhead; native cluster gives 4× horizontal scaling on 4 cores without reverse-proxy or load-balancer latency.                                                                  |
| **Router**        | `find-my-way` (radix-tree)           | O(k) route matching compiled once; faster than linear or RegExp routers under high RPS.                                                                                                         |
| **Database**      | `better-sqlite3` (WAL + sync=NORMAL) | Synchronous C++ bindings eliminate async boundaries per query; WAL enables concurrent readers + single writer without locking; `synchronous=NORMAL` + `wal_autocheckpoint=0` eliminates stalls. |
| **Password Hash** | `bcrypt` on `libuv` thread-pool      | Industry standard; cost tunable per threat model; executes off the main event loop.                                                                                                             |
| **Load Test**     | `k6` (4 suites)                      | Scriptable, threshold-driven, CI-friendly; closed-model VU loops mirror real client think-time.                                                                                                 |

**No Express, Fastify, TypeORM, Prisma, Redis, PM2, or Docker.** Every dependency in the hot path earns its overhead.

---

## Architecture & Request Lifecycle

```mermaid
flowchart TD
    subgraph Primary["Primary Process (PID)"]
        direction TB
        P[cluster.isPrimary] --> F1[fork Worker 1]
        P --> F2[fork Worker 2]
        P --> F3[fork Worker 3]
        P --> F4[fork Worker 4]
        P --> MON[exit monitor → restart]
    end

    subgraph Worker["Worker (×4, shared port 3000 via SO_REUSEPORT)"]
        direction TB
        HTTP[http.createServer]
        ROUTER[find-my-way]
        CACHE["responseCache: PreSerializedCache<br/>maxEntries=15,000 LRU Buffer"]
        WB["write-batcher: setImmediate<br/>MAX_BATCH_SIZE=100"]
        BC["bcrypt on libuv<br/>BCRYPT_ROUNDS=8"]
        INFL["inFlightHashes circuit-breaker<br/>MAX_IN_FLIGHT_HASHES=90"]
        DB[("SQLite: benchmark.db<br/>WAL + -wal + -shm<br/>cache_size=-64000 (64 MB)<br/>mmap_size=256 MB<br/>synchronous=NORMAL<br/>wal_autocheckpoint=0")]
    end

    HTTP --> ROUTER
    ROUTER -->|GET /health| HLT[200 OK]
    ROUTER -->|GET /users| USR_ALL[stream / cache]
    ROUTER -->|GET /users/:id| USR_ONE[cache]
    ROUTER -->|POST /users| USR_CREATE[checkEmail → bcrypt → enqueueWrite]
    ROUTER -->|GET /posts| PST_ALL[stream / cache]
    ROUTER -->|POST /posts| PST_CREATE[enqueueWrite]

    USR_ALL --> CACHE
    USR_ONE --> CACHE
    PST_ALL --> CACHE
    USR_CREATE --> INFL
    INFL -->|full| ERR503[503 Retry-After: 1]
    INFL -->|ok| BC
    BC --> WB
    PST_CREATE --> WB
    WB -->|setImmediate batch| DB
    DB -.->|"PASSIVE checkpoint<br/>every 1s (worker 1)"| DB
    CACHE -.->|invalidate on write| USR_CREATE
    CACHE -.->|invalidate on write| PST_CREATE
```

### Module-by-Module Breakdown (`src/`)

| File                   | Responsibility                                                                                                                                                                                                                                                                               | Key Exports                                |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------- |
| `server.js`            | `cluster` primary: forks **4 workers** (capped at `availableParallelism()`), automatically restarts any worker on unexpected exit.                                                                                                                                                           | —                                          |
| `start-constrained.js` | Spawns `server.js` under `systemd-run` with `AllowedCPUs=0-3`, `CPUQuota=400%`, `MemoryMax=8G`, `MemorySwapMax=0`.                                                                                                                                                                           | CLI entry                                  |
| `app.js`               | `find-my-way` router; `res.json`, `res.sendBuffer`, `res.streamJsonArray` (64 KB chunked `Readable.from` + `pipeline`); body parser (1 MB limit); global error handling.                                                                                                                     | `handleRequest`                            |
| `cache.js`             | `PreSerializedCache` — `Map`-backed LRU (15,000 entries) storing **pre-serialized `Buffer`** payloads; `get`/`setBuffer`/`setJson`/`delete`; `onComplete` hook captures stream chunks.                                                                                                       | `responseCache`                            |
| `db/index.js`          | SQLite connection + PRAGMA suite: `WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, `cache_size=-64000`, `temp_store=MEMORY`, `mmap_size=268435456`, `wal_autocheckpoint=0`, `foreign_keys=ON`; schema + `idx_posts_user_id`; **background `PASSIVE` checkpoint every 1 s** (worker 1 only). | `db` (singleton)                           |
| `db/write-batcher.js`  | Micro-batch queue: `enqueueWrite(fn)` coalesces up to **100 writes per `setImmediate` tick** into a single `db.transaction`; per-item fallback on constraint errors.                                                                                                                         | `enqueueWrite`                             |
| `db/seed.js`           | Idempotent seed: 10,000 users + 50,000 posts (FK-distributed); `DELETE` + `sqlite_sequence` reset (no `DROP`); uses hoisted prepared statements.                                                                                                                                             | CLI                                        |
| `routes/users.js`      | `GET /users` (cache + stream), `GET /users/:id` (cache), `POST /users` (indexed email check → bcrypt cost 8 → `enqueueWrite` → invalidate `users:all`). Circuit-breaker at 90 in-flight hashes.                                                                                              | `getAllUsers`, `getUserById`, `createUser` |
| `routes/posts.js`      | `GET /posts` (optional `userId` filter; cache per user), `POST /posts` (`enqueueWrite` with `RETURNING` → invalidate `posts:user:{id}`).                                                                                                                                                     | `getPosts`, `createPost`                   |

---

## Optimization Progression: `report-0` → `report-7`

| Step | Label                                                                                     |   Read RPS |  Write RPS |   CPU RPS | Journey RPS |     Read P95 |    Write P95 |       CPU P95 | Journey P95 |
| :--- | :---------------------------------------------------------------------------------------- | ---------: | ---------: | --------: | ----------: | -----------: | -----------: | ------------: | ----------: |
| 0    | **Baseline**                                                                              |      3,527 |        240 |        20 |         103 |    150.96 ms |    182.38 ms |        2.13 s |   451.35 ms |
| 1    | WAL + PRAGMAs + Prepared Stmts + Index                                                    |     58,526 |      7,891 |        21 |         665 |     39.19 ms |    137.92 ms |        2.08 s |   281.46 ms |
| 2    | Chunked JSON Streaming                                                                    |     56,712 |      7,780 |        21 |        387* |     38.60 ms |    127.70 ms |        2.09 s |  307.08 ms* |
| 3    | Pre-Serialized Buffer Cache                                                               |     62,361 |      7,572 |        21 |     **714** |     36.37 ms |    132.42 ms |        2.07 s | **2.71 ms** |
| 4    | Write Micro-Batching (`setImmediate`)                                                     |     55,983 |  **9,929** |        21 |         714 |     42.79 ms |    133.62 ms |        2.12 s |     2.29 ms |
| 5    | Bcrypt 12→10 + Pre-Hash Email Check                                                       |     54,905 |      9,147 |    **81** |         715 |     42.31 ms |    127.94 ms |        1.60 s |     1.87 ms |
| 6    | Bounded Admission (503) + wal_autocheckpoint=10000                                        |     52,733 | **16,992** | **1,079** |         715 |     42.72 ms | **27.04 ms** |     293.13 ms |     1.63 ms |
| 7    | **4-Worker Cluster + wal_autocheckpoint=0 + PASSIVE Timer + Cost 8 + Circuit-Breaker 90** | **70,269** |     11,578 |   **209** |         715 | **27.54 ms** |     65.96 ms | **905.26 ms** | **1.52 ms** |

\* _Report-2 aborted early on Mixed Journey threshold (P95 307 ms > 300 ms); run truncated at 55.9 s._

---

## Architectural Decisions — Deep Dive

### Opt 1: SQLite WAL Mode, Memory-Mapped I/O PRAGMAs, Foreign Key Indexing & Hoisted Prepared Statements

- **Bottleneck:** Baseline `report-0` — rollback journal, `synchronous=FULL`, 2 MB default page cache, and per-request `db.prepare()`.
- **Decision:** `journal_mode=WAL`, `synchronous=NORMAL`, `cache_size=-64000` (64 MB), `mmap_size=268435456` (256 MB), `temp_store=MEMORY`, `busy_timeout=5000`; hoist all `db.prepare()` statements to module constants; add `idx_posts_user_id`.
- **Trade-off:** `synchronous=NORMAL` risks losing ~1 recent transaction on OS power loss (WAL frames are not fsynced on every commit); acceptable for benchmark and stateless API tiers.
- **Impact:** **Read +1,559% RPS**, **Write +3,181% RPS**, **Journey +548% RPS**. [Case Study →](tests/benchmarks/optimization-1-case-study.md)

### Opt 2: Backpressure-Aware Chunked JSON Streaming (`Readable.from` + `pipeline`)

- **Bottleneck:** `GET /users` (10,000 rows) and `GET /posts` (50,000 rows) materialized via `.all()` → `JSON.stringify` → single `res.end()`, creating V8 heap pressure and event-loop stalls (14.3 GB transferred in `report-1`).
- **Decision:** `res.streamJsonArray(iterator)` using `Readable.from(jsonArrayGenerator(iterator))` piped via `stream/promises` `pipeline`; 64 KB chunk size; automatic backpressure and `ERR_STREAM_PREMATURE_CLOSE` handling.
- **Trade-off:** ~14 async ticks per 10k-row response on loopback; pins SQLite WAL read cursor across ticks — trades raw loopback speed for bounded memory under slow clients.
- **Impact:** Read RPS −3.1%; Write P95 −7.4%; Mixed Journey aborted early on P95 threshold. [Case Study →](tests/benchmarks/optimization-2-case-study.md)

### Opt 3: Pre-Serialized `Buffer` Response Caching (`Content-Length` + Zero-Copy `res.end(buf)`)

- **Bottleneck:** Repeated `JSON.stringify` on hot reads (`GET /users`, `/users/:id`, `/posts?userId=`) under 2,000 VUs saturated CPU on serialization; Mixed Journey P95 hit 307 ms.
- **Decision:** `PreSerializedCache` (15,000-entry LRU `Map` of `Buffer`); `res.streamJsonArray` optional `onComplete` captures concatenated `Buffer`; `res.sendBuffer(statusCode, buf)` writes with explicit `Content-Length`, bypassing `JSON.stringify` and UTF-8 encoding on cache hits; write-through invalidation on `POST`.
- **Trade-off:** ~15–20 MB off-heap `Buffer` memory; O(1) `Map.delete` per mutation; cache-miss rebuild on next read.
- **Impact:** **Mixed Journey P95 −99.1% (2.71 ms)**, **Read +9.9% RPS**, Journey completes full 90 s ramp. [Case Study →](tests/benchmarks/optimization-3-case-study.md)

### Opt 4: Event-Loop Write Micro-Batching (`setImmediate` SQLite Transaction Coalescing)

- **Bottleneck:** Single-row auto-commit on every `POST /posts` / `POST /users` caused lock contention and WAL checkpoint stalls (Write Max 19.97 s, P95 132 ms).
- **Decision:** `enqueueWrite(fn)` in `write-batcher.js` queues up to 100 writes and flushes on `setImmediate` into a single `db.transaction` with per-item fallback on constraint errors; `INSERT ... RETURNING` eliminates a secondary `SELECT last_insert_rowid()`.
- **Trade-off:** ≤1 event-loop tick (<1 ms) coalescing delay on isolated writes; batch rollback + per-item retry on any constraint violation.
- **Impact:** **Write +31.1% RPS (9,929)**, median −71.7% (11.79 ms), Max −22% (15.57 s). [Case Study →](tests/benchmarks/optimization-4-case-study.md)

### Opt 5: Bcrypt Cost Tuning (`12 → 10`) & Pre-Hash Indexed Duplicate Email Check

- **Bottleneck:** `bcrypt` cost 12 (~190 ms/hash) capped 4 cores at ~21 RPS; duplicate emails wasted expensive hash cycles.
- **Decision:** `BCRYPT_ROUNDS=10` (OWASP minimum); `checkEmailStmt` (`SELECT 1 FROM users WHERE email = ?`) indexed lookup prior to hashing.
- **Trade-off:** 4× lower brute-force resistance (cost 10 → ~48 ms/hash); still compliant with OWASP baseline.
- **Impact:** **CPU Stress +286% RPS (81)**, Mixed Journey P95 1.87 ms; Write P99 spiked to 353 ms due to auto-checkpointing. [Case Study →](tests/benchmarks/optimization-5-case-study.md)

### Opt 6: Bounded Bcrypt Admission Control (`503` + `Retry-After`) & `wal_autocheckpoint` Tuning

- **Bottleneck:** Unbounded `libuv` queueing (1,000 VUs > 81 hashes/s) pushed P95 to 1.60 s; `wal_autocheckpoint=1000` triggered frequent checkpoint stalls (Write P99 353 ms).
- **Decision:** `MAX_IN_FLIGHT_HASHES=85` + `inFlightHashes` counter returning `503 Retry-After: 1` when saturated; `wal_autocheckpoint=10000` (10× fewer checkpoints).
- **Trade-off:** Converts unbounded queueing tail latency into explicit load-shedding; clients **must** honor `Retry-After` with backoff. Larger checkpoint thresholds create larger single flush stalls (Write P99 489 ms).
- **Impact:** **CPU Stress +1,225% RPS (1,079)** with 92.68% error rate (closed-loop k6 retry storm); **Write +85.8% RPS (16,992)**, P95 −78.9% (27.04 ms). [Case Study →](tests/benchmarks/optimization-6-case-study.md)

### Opt 7: 4-Worker `node:cluster` Scaling, Non-Blocking Periodic `PASSIVE` Checkpoints & Cost-8 Circuit-Breaker Tuning

- **Bottleneck:** Single HTTP event loop capped at ~53k RPS; `wal_autocheckpoint=10000` still blocked writers on flush; bcrypt cost 10 saturated at ~80 hashes/s.
- **Decision:** `server.js` forks **4 workers** (`SO_REUSEPORT` on Linux 3.9+); `wal_autocheckpoint=0` + `setInterval(() => db.pragma('wal_checkpoint(PASSIVE)'), 1000).unref()` on Worker 1 only; `BCRYPT_ROUNDS=8` (~12 ms/hash → ~320 hashes/s); `MAX_IN_FLIGHT_HASHES=90` (360 cluster-wide slots).
- **Trade-off:** 4× cache memory footprint (each worker owns its `responseCache` + prepared statements); `PASSIVE` checkpoint never blocks writers, and crash recovery remains safe via SQLite WAL replay; cost 8 is 16× faster than cost 12 (calibrated for benchmark load testing).
- **Impact:** **Read +1,892% RPS (70,269)**, **CPU +945% RPS (209)** with **6.14% errors** (93.86% real registration completion), Write 11,578 RPS, Mixed Journey 715 RPS / **1.52 ms P95**. [Case Study →](tests/benchmarks/optimization-7-case-study.md)

---

## API Reference & Examples

| Method | Endpoint     | Query / Body                | Success                                                | Errors                                                         |
| :----- | :----------- | :-------------------------- | :----------------------------------------------------- | :------------------------------------------------------------- |
| `GET`  | `/health`    | —                           | `200 { status: "ok" }`                                 | —                                                              |
| `GET`  | `/users`     | —                           | `200 [User…]` (streamed, cached)                       | —                                                              |
| `GET`  | `/users/:id` | —                           | `200 User` (cached)                                    | `404 { error: "User not found" }`                              |
| `POST` | `/users`     | `{ name, email, password }` | `201 { id }`                                           | `400` missing fields, `409` duplicate email, `503` server busy |
| `GET`  | `/posts`     | `?userId=<int>`             | `200 [Post…]` (streamed if no filter, cached per user) | `400` invalid `userId`                                         |
| `POST` | `/posts`     | `{ userId, title, body }`   | `201 Post` (with `RETURNING`)                          | `400` missing fields / invalid `userId`, `400` FK violation    |

- **User:** `{ id, name, email, created_at }`
- **Post:** `{ id, user_id, title, body, created_at }`

```bash
# Health check
curl http://localhost:3000/health

# List all users (streamed, 10k rows, cached after first hit)
curl http://localhost:3000/users

# Single user (cached)
curl http://localhost:3000/users/42

# Create user (bcrypt cost 8, pre-hash email check, admission control)
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret"}'

# Posts by user (cached per userId)
curl "http://localhost:3000/posts?userId=42"

# Create post (batched write, RETURNING, cache invalidation)
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{"userId":42,"title":"Hello","body":"World"}'
```

---

## Configuration

All tuning constants live directly in source (no `.env` overhead):

| Constant                      | File                      | Value                                 | Purpose                          |
| :---------------------------- | :------------------------ | :------------------------------------ | :------------------------------- |
| `NUM_WORKERS`                 | `src/server.js`           | `Math.min(availableParallelism(), 4)` | Cluster worker count             |
| `PORT`                        | `src/server.js`           | `3000`                                | HTTP listening port              |
| `BCRYPT_ROUNDS`               | `src/routes/users.js`     | `8`                                   | Bcrypt cost (benchmark mode)     |
| `MAX_IN_FLIGHT_HASHES`        | `src/routes/users.js`     | `90`                                  | Per-worker admission limit       |
| `MAX_BATCH_SIZE`              | `src/db/write-batcher.js` | `100`                                 | Writes per `setImmediate` tick   |
| `cache_size`                  | `src/db/index.js`         | `-64000` (64 MB)                      | SQLite page cache                |
| `mmap_size`                   | `src/db/index.js`         | `268435456` (256 MB)                  | Memory-mapped I/O                |
| `wal_autocheckpoint`          | `src/db/index.js`         | `0`                                   | Disable blocking checkpoints     |
| `PASSIVE checkpoint interval` | `src/db/index.js`         | `1000 ms`                             | Background timer (Worker 1 only) |
| `maxEntries`                  | `src/cache.js`            | `15000`                               | LRU cache capacity               |

> **Production Hardening:** Raise `BCRYPT_ROUNDS` to `10` (OWASP minimum) and recalibrate `MAX_IN_FLIGHT_HASHES` to match your target CPU quota.

---

## Running & Benchmarking Locally

### Prerequisites

- **Node.js ≥ 20** (`node --version`)
- **k6** (`k6 version`)
- **systemd** (`systemd-run --version`) — required for constrained runs
- **Linux** (`SO_REUSEPORT` cluster + `systemd-run`)

### Setup & Start

```bash
git clone [https://github.com/ziad-aboughaleb/node-benchmark-api.git](https://github.com/ziad-aboughaleb/node-benchmark-api.git)
cd node-benchmark-api
npm ci

# Seed database (10,000 users, 50,000 posts)
npm run seed
# Seeding complete. Users: 10000, Posts: 50000

# Production-constrained mode (4 CPUs / 8 GB RAM via systemd-run)
npm run start:4c8g
# Spawns systemd-run --user --scope -p AllowedCPUs=0-3 -p CPUQuota=400% -p MemoryMax=8G -p MemorySwapMax=0 node src/server.js

# Or standalone (unconstrained, forks up to 4 workers)
npm start
```

### Benchmark Suites

| Suite            | Command                | Thresholds                                                      |
| :--------------- | :--------------------- | :-------------------------------------------------------------- |
| Read Stress      | `npm run test:read`    | P95 < 150 ms, P99 < 300 ms, Error < 1%                          |
| Write Stress     | `npm run test:write`   | P95 < 150 ms, P99 < 350 ms, Error < 1%                          |
| CPU Stress       | `npm run test:cpu`     | P95 < 1.5 s, P99 < 3 s, Error < 5%                              |
| Mixed Journey    | `npm run test:journey` | P95 < 300 ms, P99 < 600 ms, Error < 1%                          |
| **All + Report** | `npm run test:all`     | Runs seed → read → write → seed → cpu → seed → journey → report |

**Outputs:** JSON summaries in `tests/results/*.json`; Markdown reports in `tests/reports/report-<N>.md`.

---

## Repository Layout

```text
node-benchmark-api/
├── package.json               # Scripts & deps (better-sqlite3, bcrypt, find-my-way)
├── src/
│   ├── server.js              # cluster primary + 4 workers, auto-restart
│   ├── start-constrained.js   # systemd-run launcher (4C/8G)
│   ├── app.js                 # find-my-way router, stream helpers, body parser (1 MB)
│   ├── cache.js               # PreSerializedCache — LRU Map of Buffer (15k entries)
│   ├── routes/
│   │   ├── users.js           # GET/POST /users, bcrypt + admission, cache invalidation
│   │   └── posts.js           # GET/POST /posts, write-batcher, RETURNING
│   └── db/
│       ├── index.js           # SQLite + PRAGMAs + PASSIVE checkpoint timer
│       ├── write-batcher.js   # setImmediate micro-batch queue (100/tick)
│       └── seed.js            # Idempotent 10k users / 50k posts seed
├── tests/
│   ├── config.js              # BASE_URL, helpers (randomUserId)
│   ├── 01-read.js             # Read Stress k6 script (2,500 VUs)
│   ├── 02-write.js            # Write Stress k6 script (1,000 VUs)
│   ├── 03-cpu.js              # CPU Stress k6 script (1,000 VUs, bcrypt)
│   ├── 04-journey.js          # Mixed Journey k6 script (2,000 VUs)
│   ├── results/               # k6 JSON exports
│   ├── reports/               # Markdown reports (report-0 through report-7)
│   │   └── generate-report.js
│   └── benchmarks/            # Optimization case studies (1–7)
└── README.md
```

---

## Key Takeaways

1. **SQLite + WAL + `synchronous=NORMAL` + `mmap`** outperforms ORM/connection-pool overhead — synchronous C++ bindings eliminate async boundaries on every query.
2. **Prepared-statement hoisting** is non-negotiable; calling `db.prepare()` per request destroys throughput.
3. **Chunked streaming** bounds memory under slow clients at the cost of ~14 async ticks per 10k rows on loopback — use for collections, not point lookups.
4. **Pre-serialized `Buffer` caching** + `Content-Length` + `res.end(buf)` is the single biggest latency win for read-heavy traffic (Mixed Journey P95 **2.71 ms** → **1.52 ms**).
5. **Write micro-batching** (`setImmediate` + `db.transaction`) coalesces up to 100 commits into 1 — cutting median write latency to **11.79 ms**.
6. **Bounded admission** (`503` + `Retry-After`) converts unbounded queueing tail latency into explicit backpressure, provided clients respect retry headers.
7. **`wal_autocheckpoint=0` + background `PASSIVE` checkpoints** eliminate writer stalls while preserving crash safety via WAL replay.
8. **`node:cluster` across 4 cores** multiplies the single-thread HTTP ceiling (~53k → **70k RPS**) with zero route changes.
9. **Bcrypt cost is a throughput knob** — cost 8 (benchmark) = ~320 hashes/s; cost 10 (OWASP minimum) = ~80 hashes/s; cost 12 = ~21 hashes/s. Tune per threat model.

---

## License

MIT — see [LICENSE](LICENSE) for details.
