### Optimization 2: Streaming JSON Responses for Large Collections

**Bottleneck:** `GET /users` and `GET /posts` (without `userId`) materialized full result sets into memory via `stmt.all()` before serializing to JSON, creating V8 heap pressure and event-loop stalls under concurrent load (`14.30 GB` transferred in `report-1.md`).

**Implementation:** Three coordinated changes in `src/`:

1. **Chunked stream helper** in `src/app.js`: added `res.streamJsonArray(iterator)` using `Readable.from(jsonArrayGenerator(iterator))` piped via `node:stream/promises` `pipeline`. The generator yields **64 KB** chunks (`STREAM_CHUNK_SIZE = 64 * 1024`), serializing rows incrementally with automatic backpressure and `ERR_STREAM_PREMATURE_CLOSE` handling.
2. **Users collection streaming** in `src/routes/users.js`: switched `GET /users` from `getAllUsersStmt.all()` to `res.streamJsonArray(getAllUsersStmt.iterate())`.
3. **Posts collection streaming** in `src/routes/posts.js`: switched unfiltered `GET /posts` to `res.streamJsonArray(getAllPostsStmt.iterate())`, while keeping `res.json()` for filtered `/posts?userId=` and single-row `/users/:id` lookups.

---

#### Benchmark Results (vs Previous Run)

| Suite             | Metric | Before (`report-1`) | After (`report-2`) | Step Impact | vs Baseline (`report-0`) |
| :---------------- | :----- | ------------------: | -----------------: | ----------: | -----------------------: |
| **Read Stress**   | RPS    |              58,526 |             56,712 |   **−3.1%** |                  +1,508% |
|                   | P95    |            39.19 ms |           38.60 ms |   **−1.5%** |                   −74.4% |
|                   | P99    |            56.60 ms |           55.87 ms |   **−1.3%** |                   −66.4% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Write Stress**  | RPS    |               7,891 |              7,780 |   **−1.4%** |                  +3,135% |
|                   | P95    |           137.92 ms |          127.70 ms |   **−7.4%** |                   −30.0% |
|                   | P99    |           197.09 ms |          180.15 ms |   **−8.6%** |                   −42.6% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **CPU Stress**    | RPS    |                  21 |                 21 |          0% |                    +2.5% |
|                   | P95    |              2.08 s |             2.09 s |       +0.5% |                    −1.7% |
|                   | P99    |              2.20 s |             2.21 s |       +0.5% |                    −0.5% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Mixed Journey** | RPS    |                 665 |                387 |  **−41.8%** |                    +277% |
|                   | P95    |           281.46 ms |          307.08 ms |   **+9.1%** |                   −32.0% |
|                   | P99    |           401.13 ms |          380.10 ms |   **−5.3%** |                   −38.7% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |

---

#### Technical Notes & Trade-offs

- **Measurement & Load Profile Caveat:** Mixed Journey total requests dropped from 63,052 → 21,625 (−65.7%) and `Data Received` from 14.30 GB → 5.19 GB. Because `tests/04-journey.js` enforces `abortOnFail` on `p(95)<300`, `report-2` aborted at 55.9 s (1,164 VUs) when P95 hit 307.08 ms, whereas `report-1` completed the full 90 s ramp to 2,000 VUs. The median latency shift (22.57 ms → 65.16 ms, +188.7%) is a real scheduling effect, while the aggregate RPS drop is amplified by the early abort.

- **Trade-off / Side Effect:** Streaming eliminates `O(N)` full-array heap allocations, bounding V8 memory per response to ~64 KB and improving Mixed Journey P99 tail latency (401.13 ms → 380.10 ms). However, on gigabit loopback (`127.0.0.1`), `Readable.from` + `pipeline` introduces ~14 async stream-tick round-trips per 10,000-row response and pins SQLite WAL read cursors across async ticks, trading raw loopback throughput for bounded memory under slow WAN clients.

- **Further Optimizations & Next Bottleneck:**
  1. **Mixed Journey** repeatedly scans and serializes the same 10,000-row user collection and hot user/post lookups across 2,000 VUs, keeping CPU bound on JSON serialization. **Next step (Optimization 3):** introduce in-memory pre-serialized response caching (`Buffer`/JSON string cache with write invalidation on `POST /users` and `POST /posts`).
  2. **Write Stress Max latency** (21.27 s) remains elevated due to single-row transaction commits and WAL checkpoint stalls under 1,000 concurrent writers. **Planned:** implement write micro-batching (`db.transaction`) on `POST /posts`.
  3. **CPU Stress** remains the only standalone suite failing its P95 threshold (2.09 s > 1.5 s) because bcrypt at cost 12 saturates all 4 libuv threads and 4 CPU cores (~21 RPS). **Planned:** tune cost/algorithm or worker/cluster scaling.
