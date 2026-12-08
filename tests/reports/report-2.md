# Benchmark Report #2

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     4,253,462 | 🟢 +2526.2% |
| Throughput (RPS)         |                  56,712 req/s | 🟢 +1508.0% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.78 GB (24.34 MB/s) |           — |
| Data Sent                |         462.37 MB (6.16 MB/s) |           — |
| Latency Avg              |                      20.22 ms |   🟢 -82.7% |
| Latency Median (p50)     |                      17.27 ms |   🟢 -83.0% |
| Latency p90              |                      35.24 ms |   🟢 -75.5% |
| Latency p95              |                      38.60 ms |   🟢 -74.4% |
| Latency p99              |                      55.87 ms |   🟢 -66.4% |
| Latency Max              |                       11.48 s |   🟢 -57.9% |
| TTFB Avg / p95 / Max     | 20.19 ms / 38.55 ms / 11.48 s |   🟢 -82.7% |
| TCP Connect Avg / Max    |            0.00 ms / 19.36 ms |   🟢 -62.8% |
| Socket Blocked Avg / Max |            0.00 ms / 33.05 ms |   🟢 -27.4% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **100.00%** (4,253,462 / 4,253,462)

## Write Stress

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                        583,476 | 🟢 +20208.9% |
| Throughput (RPS)         |                    7,780 req/s |  🟢 +3134.9% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |               0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                        100.00% |         0.0% |
| Data Received            |          106.23 MB (1.42 MB/s) |            — |
| Data Sent                |          123.80 MB (1.65 MB/s) |            — |
| Latency Avg              |                       56.19 ms |    🟢 -51.6% |
| Latency Median (p50)     |                       15.74 ms |    🟢 -86.2% |
| Latency p90              |                       98.85 ms |    🟢 -41.7% |
| Latency p95              |                      127.70 ms |    🟢 -30.0% |
| Latency p99              |                      180.15 ms |    🟢 -42.6% |
| Latency Max              |                        21.27 s |   🔴 +606.5% |
| TTFB Avg / p95 / Max     | 56.17 ms / 127.65 ms / 21.27 s |    🟢 -51.6% |
| TCP Connect Avg / Max    |              0.00 ms / 8.26 ms |    🟢 -89.4% |
| Socket Blocked Avg / Max |              0.00 ms / 8.31 ms |    🟢 -80.5% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (583,476 / 583,476)

## CPU Stress (Bcrypt)

| Metric                   |                    Value | vs Baseline |
| :----------------------- | -----------------------: | ----------: |
| Total Requests           |                      250 |    🟢 +2.5% |
| Throughput (RPS)         |                 21 req/s |    🟢 +2.5% |
| Max VUs                  |                    1,000 |           — |
| Error Rate               |         0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                  100.00% |        0.0% |
| Data Received            |     46.39 KB (3.88 KB/s) |           — |
| Data Sent                |     69.52 KB (5.82 KB/s) |           — |
| Latency Avg              |                   1.16 s |    🟢 -1.6% |
| Latency Median (p50)     |                   1.13 s |    🟢 -5.9% |
| Latency p90              |                   2.01 s |    🟢 -0.5% |
| Latency p95              |                   2.09 s |    🟢 -1.7% |
| Latency p99              |                   2.21 s |    🟢 -0.5% |
| Latency Max              |                   2.21 s |    🟢 -2.0% |
| TTFB Avg / p95 / Max     | 1.16 s / 2.09 s / 2.21 s |    🟢 -1.6% |
| TCP Connect Avg / Max    |        0.03 ms / 0.42 ms |   🟢 -18.6% |
| Socket Blocked Avg / Max |        0.04 ms / 0.82 ms |   🟢 -13.3% |

**Thresholds**

- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`
- ✅ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **100.00%** (250 / 250)

## Mixed Journey

| Metric                   |                           Value | vs Baseline |
| :----------------------- | ------------------------------: | ----------: |
| Total Requests           |                          21,625 | 🟢 +1077.2% |
| Throughput (RPS)         |                       387 req/s |  🟢 +276.8% |
| Max VUs                  |                           2,000 |           — |
| Error Rate               |                0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                         100.00% |        0.0% |
| Data Received            |            5.19 GB (95.09 MB/s) |           — |
| Data Sent                |            2.71 MB (49.58 KB/s) |           — |
| Latency Avg              |                       132.64 ms |  🔴 +120.2% |
| Latency Median (p50)     |                        65.16 ms |  🔴 +959.2% |
| Latency p90              |                       259.21 ms |   🟢 -10.2% |
| Latency p95              |                       307.08 ms |   🟢 -32.0% |
| Latency p99              |                       380.10 ms |   🟢 -38.7% |
| Latency Max              |                         14.16 s | 🔴 +1125.2% |
| TTFB Avg / p95 / Max     | 131.04 ms / 305.81 ms / 14.15 s |  🔴 +118.1% |
| TCP Connect Avg / Max    |              0.01 ms / 14.66 ms |   🟢 -85.4% |
| Socket Blocked Avg / Max |              0.01 ms / 14.69 ms |   🟢 -82.8% |

**Thresholds**

- ❌ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **100.00%** (5,720 / 5,720)
- `GET /users/:id status 200`: **100.00%** (5,544 / 5,544)
- `GET /posts?userId status 200`: **100.00%** (5,342 / 5,342)
- `POST /posts status 201`: **100.00%** (5,019 / 5,019)

---

_Generated by `tests/reports/generate-report.js`_
