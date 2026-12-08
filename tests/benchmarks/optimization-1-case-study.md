### Optimization 1: SQLite Concurrency Tuning & Prepared Statement Caching

**Bottleneck:** Baseline `report-0.md` showed SQLite as the primary bottleneck: Read Stress at only 3,527 RPS with P95 151 ms (failing `<150 ms` threshold), Write Stress at 240 RPS with P95 182 ms, and Mixed Journey at 103 RPS with P95 451 ms. All suites ran single-threaded through `better-sqlite3` with default PRAGMAs (rollback journal, `synchronous=FULL`, no WAL, tiny page cache), and every request re-prepared SQL statements, causing massive parse/plan overhead under load.

**Implementation:** Three coordinated changes in `src/`:

1. **PRAGMA tuning** in `src/db/index.js`: enabled WAL mode (`journal_mode=WAL`), relaxed durability (`synchronous=NORMAL`), added 5 s busy timeout, grew page cache to 64 MB (`cache_size=-64000`), moved temp tables to memory (`temp_store=MEMORY`), and enabled 256 MB mmap (`mmap_size=268435456`).
2. **Prepared-statement hoisting** in `src/routes/users.js` and `src/routes/posts.js`: moved `db.prepare()` calls to module-level constants so statements are compiled once at startup, not per-request. Removed `async` from route handlers since they now run synchronously.
3. **Index & seed fix**: added `CREATE INDEX idx_posts_user_id ON posts(user_id)` and changed seed to `DELETE` + `sqlite_sequence` reset instead of `DROP/CREATE` (avoids schema churn).

---

#### Benchmark Results (vs Previous Run)

| Suite             | Metric | Before (`report-0`) | After (`report-1`) |   Step Impact |
| :---------------- | :----- | ------------------: | -----------------: | ------------: |
| **Read Stress**   | RPS    |               3,527 |             58,526 | **+1,559.4%** |
|                   | P95    |           150.96 ms |           39.19 ms |    **−74.0%** |
|                   | P99    |           166.47 ms |           56.60 ms |    **−66.0%** |
|                   | Errors |               0.00% |              0.00% |          0.0% |
| **Write Stress**  | RPS    |                 240 |              7,891 | **+3,181.3%** |
|                   | P95    |           182.38 ms |          137.92 ms |    **−24.4%** |
|                   | P99    |           313.84 ms |          197.09 ms |    **−37.2%** |
|                   | Errors |               0.00% |              0.00% |          0.0% |
| **CPU Stress**    | RPS    |                  20 |                 21 |     **+2.5%** |
|                   | P95    |              2.13 s |             2.08 s |     **−2.3%** |
|                   | P99    |              2.22 s |             2.20 s |     **−0.7%** |
|                   | Errors |               0.00% |              0.00% |          0.0% |
| **Mixed Journey** | RPS    |                 103 |                665 |   **+548.1%** |
|                   | P95    |           451.35 ms |          281.46 ms |    **−37.6%** |
|                   | P99    |           621.04 ms |          401.13 ms |    **−35.4%** |
|                   | Errors |               0.00% |              0.00% |          0.0% |

_(Note: Optimization 1 omits `vs Baseline` column since `report-0` IS the baseline.)_

---

#### Technical Notes & Trade-offs

- **Measurement & Load Profile Caveat:** Mixed Journey `Avg` latency rose **+105%** (60 → 124 ms) and `Median` **+267%** (6 → 23 ms) despite P95/P99 improving. This is expected: the 6.5× higher sustained throughput (665 vs 103 RPS) shifts the traffic mix toward the heavier `POST /posts` and `GET /posts?userId` endpoints, increasing queueing delay at the median while the tail improves because WAL + prepared statements eliminate the worst-case lock contention and re-prepare spikes. Additionally, `report-0` hit `abortOnFail` early (18 s at 277 VUs), truncating the peak-VU phase, whereas `report-1` survived the full 90 s ramp up to all 2,000 VUs.

- **Trade-off / Side Effect:** Write Stress `Max` latency spiked from 3.01 s → **21.53 s (+615%)**. WAL with `synchronous=NORMAL` batches commits, but under extreme VU contention (1,000 VUs) a single WAL autocheckpoint can stall a writer for tens of seconds. This is a known WAL trade-off: vastly better throughput and tail latency at the cost of occasional long pauses during checkpointing. Mitigation: tune `wal_autocheckpoint` or batch writes via `db.transaction` in a later step.

- **Further Optimizations & Next Bottleneck:**
  1. **Mixed Journey** now transfers `Data Received` at 154.53 MB/s (**14.30 GB** total) — large 10,000-row JSON payloads (`GET /users`) are materialized via `.all()` and serialized synchronously on a single event loop. **Next step (Optimization 2):** implement chunked JSON streaming via `stmt.iterate()` with HTTP backpressure handling on large list endpoints.
  2. **Write Stress Max latency** (21.53 s) points to WAL checkpoint and single-row transaction overhead under 1,000 concurrent writers. **Planned:** implement write micro-batching (`db.transaction`) on `POST /posts`.
  3. **CPU Stress** remains the only suite failing its P95 threshold (2.08 s > 1.5 s). Bcrypt at cost 12 saturates all 4 libuv threads and 4 CPU cores (~21 RPS). **Planned:** tune cost/algorithm or adjust threadpool/concurrency queueing.
