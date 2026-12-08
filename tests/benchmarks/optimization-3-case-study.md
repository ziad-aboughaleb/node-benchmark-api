### Optimization 3: Pre-Serialized Response Cache with LRU Eviction

**Bottleneck:** Repeated `JSON.stringify` serialization on hot read endpoints (`GET /users`, `GET /users/:id`, `GET /posts?userId=`) consumed CPU cycles and created V8 GC pressure under concurrent load (`15.32 GB` transferred across 2,000 VUs), pushing Mixed Journey P95 to **307.08 ms** (failing the 300 ms threshold and aborting `report-2.md` at 55.9 s).

**Implementation:** Three coordinated changes in `src/`:

1. **Bounded LRU Buffer cache** in `src/cache.js`: added `PreSerializedCache` (`maxEntries = 15,000`) storing pre-serialized UTF-8 `Buffer` payloads with `O(1)` `Map`-based LRU eviction and prefix/key invalidation.
2. **Stream-capture & raw buffer response helpers** in `src/app.js`: updated `res.streamJsonArray(iterator, { onComplete })` to optionally collect yielded 64 KB chunks and cache the concatenated `Buffer` upon stream completion, and added `res.sendBuffer(statusCode, buf)` to write cached `Buffer`s directly with explicit `Content-Length`—bypassing `JSON.stringify` and UTF-8 encoding on cache hits.
3. **Cache-aside reads & write-through invalidation** in `src/routes/users.js` and `src/routes/posts.js`: served `GET /users` (`users:all`), `GET /users/:id` (`user:{id}`), and `GET /posts?userId=` (`posts:user:{id}`) from `responseCache` on hits (populating on misses), and invalidated affected keys (`users:all`, `posts:user:{id}`) on `POST /users` and `POST /posts`.

---

#### Benchmark Results (vs Previous Run)

| Suite             | Metric | Before (`report-2`) | After (`report-3`) | Step Impact | vs Baseline (`report-0`) |
| :---------------- | :----- | ------------------: | -----------------: | ----------: | -----------------------: |
| **Read Stress**   | RPS    |              56,712 |             62,361 |   **+9.9%** |                  +1,668% |
|                   | P95    |            38.60 ms |           36.37 ms |   **−5.8%** |                   −75.9% |
|                   | P99    |            55.87 ms |           54.13 ms |   **−3.1%** |                   −67.4% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Write Stress**  | RPS    |               7,780 |              7,572 |   **−2.7%** |                  +3,048% |
|                   | P95    |           127.70 ms |          132.42 ms |   **+3.7%** |                   −27.4% |
|                   | P99    |           180.15 ms |          181.54 ms |   **+0.8%** |                   −42.2% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **CPU Stress**    | RPS    |                  21 |                 21 |          0% |                    +2.9% |
|                   | P95    |              2.09 s |             2.07 s |   **−1.0%** |                    −3.0% |
|                   | P99    |              2.21 s |             2.20 s |   **−0.5%** |                    −0.9% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Mixed Journey** | RPS    |                 387 |                714 |  **+84.5%** |                    +596% |
|                   | P95    |           307.08 ms |            2.71 ms |  **−99.1%** |                   −99.4% |
|                   | P99    |           380.10 ms |            8.40 ms |  **−97.8%** |                   −98.6% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |

---

#### Technical Notes & Trade-offs

- **Measurement & Load Profile Caveat:** Mixed Journey total requests jumped from 21,625 → 67,540 (+212.3%) and `Data Received` from 5.19 GB → 15.32 GB because `report-2` aborted early at 55.9 s (1,164 VUs) when P95 crossed 300 ms, whereas `report-3` completed the full 90 s ramp to 2,000 VUs with a **2.71 ms** P95. Aggregate Mixed Journey RPS (714 req/s) is now bounded by the closed-model **5 s VU think-time** (`178.5 iterations/s × 4 requests`) rather than server CPU capacity.

- **Trade-off / Side Effect:** Pre-serializing responses into `Buffer`s trades ~15–20 MB of off-heap V8 `Buffer` memory (`users:all` ≈ 950 KB plus up to 14,999 `user:{id}` / `posts:user:{id}` entries at ~0.1–1 KB each) to eliminate repeated SQLite scans and `JSON.stringify` overhead, slashing Mixed Journey P95 by **99.1%** and boosting Read Stress throughput by **9.9%** (`62,361 req/s`). Write-through invalidation adds `O(1)` `Map.delete` overhead per `POST /users` or `POST /posts` mutation and forces a single cache-miss rebuild on the next read.

- **Further Optimizations & Next Bottleneck:**
  1. **Write Stress Max latency** (`19.97 s`) and P95 (`132.42 ms`) remain elevated because every `POST /posts` request commits an individual SQLite transaction (`INSERT` + `last_insert_rowid`), triggering WAL lock contention and checkpoint stalls under 1,000 concurrent writers. **Next step (Optimization 4):** implement write micro-batching (`db.transaction`) on `POST /posts`.
  2. **CPU Stress** remains the only standalone suite failing its P95 threshold (`2.07 s > 1.5 s`) because bcrypt at cost 12 saturates all 4 libuv threads and 4 CPU cores (~21 RPS). **Planned:** tune cost/algorithm or worker/cluster scaling.
