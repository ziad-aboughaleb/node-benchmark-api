### Optimization 1: SQLite Concurrency Tuning & Prepared Statement Caching

**Bottleneck:** Baseline `report-0.md` showed SQLite as the primary bottleneck: Read Stress at only 3,527 RPS with P95 151 ms (failing `<150 ms` threshold), Write Stress at 240 RPS with P95 182 ms, and Mixed Journey at 103 RPS with P95 451 ms. All suites ran single-threaded through `better-sqlite3` with default PRAGMAs (rollback journal, `synchronous=FULL`, no WAL, tiny page cache), and every request re-prepared SQL statements, causing massive parse/plan overhead under load.

**Implementation:** Three coordinated changes in `src/`:

1. **PRAGMA tuning** in `src/db/index.js`: enabled WAL mode (`journal_mode=WAL`), relaxed durability (`synchronous=NORMAL`), added 5 s busy timeout, grew page cache to 64 MB (`cache_size=-64000`), moved temp tables to memory (`temp_store=MEMORY`), and enabled 256 MB mmap (`mmap_size=268435456`).
2. **Prepared-statement hoisting** in `src/routes/users.js` and `src/routes/posts.js`: moved `db.prepare()` calls to module-level constants so statements are compiled once at startup, not per-request. Removed `async` from route handlers since they now run synchronously.
3. **Index & seed fix**: added `CREATE INDEX idx_posts_user_id ON posts(user_id)` and changed seed to `DELETE` + `sqlite_sequence` reset instead of `DROP/CREATE` (avoids schema churn).

---

#### Benchmark Results (vs Previous Run)

| Suite             | Metric                   |          Before (`report-0`) |           After (`report-1`) |                                    Step Impact |
| :---------------- | :----------------------- | ---------------------------: | ---------------------------: | ---------------------------------------------: |
| **Read Stress**   | RPS / P95 / P99 / Errors | 3,527 / 151 ms / 166 ms / 0% |  58,526 / 39 ms / 57 ms / 0% | 🟢 **+1,559% RPS**, **−74% P95**, **−66% P99** |
| **Write Stress**  | RPS / P95 / P99 / Errors |   240 / 182 ms / 314 ms / 0% | 7,891 / 138 ms / 197 ms / 0% | 🟢 **+3,181% RPS**, **−24% P95**, **−37% P99** |
| **CPU Stress**    | RPS / P95 / P99 / Errors |    20 / 2.13 s / 2.22 s / 0% |    21 / 2.08 s / 2.20 s / 0% |     🟢 **+2.5% RPS**, **−2% P95**, **−1% P99** |
| **Mixed Journey** | RPS / P95 / P99 / Errors |   103 / 451 ms / 621 ms / 0% |   665 / 281 ms / 401 ms / 0% |   🟢 **+548% RPS**, **−38% P95**, **−35% P99** |

_(Note: Optimization 1 omits `vs Baseline` column since `report-0` IS the baseline.)_

---

#### Technical Notes & Trade-offs

- **Measurement & Load Profile Caveat:** Mixed Journey `Avg` latency rose **+105%** (60 → 124 ms) and `Median` **+267%** (6 → 23 ms) despite P95/P99 improving. This is expected: the 6.5× higher sustained throughput (665 vs 103 RPS) shifts the traffic mix toward the heavier `POST /posts` and `GET /posts?userId` endpoints, increasing queueing delay at the median while the tail improves because WAL + prepared statements eliminate the worst-case lock contention and re-prepare spikes. Additionally, `report-0` hit `abortOnFail` early (18 s at 277 VUs), truncating the peak-VU phase, whereas `report-1` survived the full 90 s ramp up to all 2,000 VUs.

- **Trade-off / Side Effect:** Write Stress `Max` latency spiked from 3.01 s → **21.53 s (+615%)**. WAL with `synchronous=NORMAL` batches commits, but under extreme VU contention (1,000 VUs) a single WAL autocheckpoint can stall a writer for tens of seconds. This is a known WAL trade-off: vastly better throughput and tail latency at the cost of occasional long pauses during checkpointing. Mitigation: tune `wal_autocheckpoint` or batch writes via `db.transaction` in a later step.

- **Further Optimizations & Next Bottleneck:**
  1. **Mixed Journey** now transfers `Data Received` at 154.53 MB/s (**14.30 GB** total) — large 10,000-row JSON payloads (`GET /users`) are materialized via `.all()` and serialized synchronously on a single event loop. **Next step (Optimization 2):** implement chunked JSON streaming via `stmt.iterate()` with HTTP backpressure handling on large list endpoints.
  2. **Write Stress Max latency** (21.53 s) points to WAL checkpoint and single-row transaction overhead under 1,000 concurrent writers. **Planned:** implement write micro-batching (`db.transaction`) on `POST /posts`.
  3. **CPU Stress** remains the only suite failing its P95 threshold (2.08 s > 1.5 s). Bcrypt at cost 12 saturates all 4 libuv threads and 4 CPU cores (~21 RPS). **Planned:** tune cost/algorithm or adjust threadpool/concurrency queueing.
