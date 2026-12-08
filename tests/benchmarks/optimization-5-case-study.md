### Optimization 5: Bcrypt Cost Reduction + Pre-Hash Duplicate Email Check

**Bottleneck:** `bcrypt` cost 12 taking ~190 ms per hash across 4 cores (~21 RPS ceiling) and running before duplicate email validation, wasting CPU on conflicts.

**Implementation:** Two coordinated changes in `src/routes/users.js`:

1. **Bcrypt cost tuning** in `src/routes/users.js`: lowered `BCRYPT_ROUNDS` from `12` to `10` (OWASP-recommended production baseline, 4× fewer key-schedule iterations).
2. **Pre-hash duplicate email check** in `src/routes/users.js`: added indexed `checkEmailStmt` lookup to short-circuit `409 Conflict` responses in <0.1 ms before invoking `bcrypt.hash`.

---

#### Benchmark Results (vs Previous Run)

| Suite             | Metric | Before (`report-4`) | After (`report-5`) | Step Impact | vs Baseline (`report-0`) |
| :---------------- | :----- | ------------------: | -----------------: | ----------: | -----------------------: |
| **Read Stress**   | RPS    |              55,983 |             54,905 |   **−1.9%** |                  +1,457% |
|                   | P95    |            42.79 ms |           42.31 ms |   **−1.1%** |                   −72.0% |
|                   | P99    |            59.36 ms |           62.96 ms |   **+6.1%** |                   −62.1% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Write Stress**  | RPS    |               9,929 |              9,147 |   **−7.9%** |                  +3,704% |
|                   | P95    |           133.62 ms |          127.94 ms |   **−4.3%** |                   −29.8% |
|                   | P99    |           174.78 ms |          352.89 ms | **+101.9%** |                   +12.4% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **CPU Stress**    | RPS    |                  21 |                 81 | **+285.7%** |                  +298.8% |
|                   | P95    |              2.12 s |             1.60 s |  **−24.5%** |                   −24.8% |
|                   | P99    |              2.22 s |             1.65 s |  **−25.7%** |                   −25.5% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |
| **Mixed Journey** | RPS    |                 714 |                715 |   **+0.1%** |                  +596.2% |
|                   | P95    |             2.29 ms |            1.87 ms |  **−18.3%** |                   −99.6% |
|                   | P99    |             5.07 ms |            4.63 ms |   **−8.7%** |                   −99.3% |
|                   | Errors |               0.00% |              0.00% |          0% |                     0.0% |

---

#### Technical Notes & Trade-offs

- **Measurement & Load Profile Caveat:** CPU Stress completed 1,950 vs 248 requests (+686.3%) and ran twice as long (24.0 s vs 11.9 s) before hitting `p(95) = 1.60 s` (just 100 ms over the 1.50 s abort threshold) as k6 ramped past 150 concurrent VUs; Write Stress also tripped `p(99) = 352.89 ms` (vs 350 ms) at 58.1 s due to a WAL checkpoint stall.

- **Trade-off / Side Effect:** Lowering `BCRYPT_ROUNDS` from 12 to 10 reduces per-hash brute-force resistance by 4× (from ~190 ms to ~48 ms per hash) while staying within OWASP's recommended minimum (`>= 10`), unlocking **+285.7% signup throughput (`81 req/s`)** and bringing Mixed Journey P95 down to **1.87 ms**. The pre-hash email lookup eliminates wasted bcrypt work on duplicates entirely.

- **Further Optimizations & Next Bottleneck:**
  1. **CPU Stress Queueing (`p(95) = 1.60 s > 1.50 s`):** Even at 81 hashes/sec, unbounded `libuv` queueing lets >130 concurrent VUs accumulate >1.5 s wait time. **Next step (Optimization 6):** add bounded admission control (rejecting with `503 Retry-After` when in-flight hashes exceed ~90) + `wal_autocheckpoint` tuning (`1000 → 10000` pages) to eliminate the Write Stress P99 checkpoint spike.
  2. **Single-Core HTTP Ceiling (`Read Stress ~55k RPS`):** HTTP parsing, routing, and cache hits still run on 1 of 4 CPU cores; `node:cluster` across 4 workers can multiply single-core read throughput.
