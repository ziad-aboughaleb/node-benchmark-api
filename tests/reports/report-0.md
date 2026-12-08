# Benchmark Report (Baseline)

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1

## Read Stress

| Metric                   |                           Value |
| :----------------------- | ------------------------------: |
| Total Requests           |                         220,948 |
| Throughput (RPS)         |                     2,284 req/s |
| Max VUs                  |                           2,500 |
| Error Rate               |            0.48% (1,063 failed) |
| Checks Pass Rate         |                          99.52% |
| Data Received            |          94.38 MB (998.85 KB/s) |
| Data Sent                |          23.92 MB (253.12 KB/s) |
| Latency Avg              |                       305.72 ms |
| Latency Median (p50)     |                       143.43 ms |
| Latency p90              |                       208.71 ms |
| Latency p95              |                       220.25 ms |
| Latency p99              |                       245.65 ms |
| Latency Max              |                         53.64 s |
| TTFB Avg / p95 / Max     | 305.70 ms / 220.22 ms / 53.64 s |
| TCP Connect Avg / Max    |              36.55 ms / 19.75 s |
| Socket Blocked Avg / Max |              36.55 ms / 19.75 s |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ❌ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **99.52%** (219,885 / 220,948)

## Write Stress

| Metric                   |                      Value |
| :----------------------- | -------------------------: |
| Total Requests           |                     10,033 |
| Throughput (RPS)         |                  105 req/s |
| Max VUs                  |                      1,000 |
| Error Rate               |         2.56% (257 failed) |
| Checks Pass Rate         |                     97.44% |
| Data Received            |       1.77 MB (19.04 KB/s) |
| Data Sent                |       2.06 MB (22.17 KB/s) |
| Latency Avg              |                     3.09 s |
| Latency Median (p50)     |                  431.60 ms |
| Latency p90              |                     1.96 s |
| Latency p95              |                    35.40 s |
| Latency p99              |                    49.66 s |
| Latency Max              |                    57.57 s |
| TTFB Avg / p95 / Max     | 3.09 s / 35.40 s / 57.57 s |
| TCP Connect Avg / Max    |        161.14 ms / 19.75 s |
| Socket Blocked Avg / Max |        161.15 ms / 19.75 s |

**Thresholds**

- ❌ `http_req_duration: p(95)<150`
- ❌ `http_req_duration: p(99)<350`
- ❌ `http_req_failed: rate<0.01`

**Checks**

- `status is 201`: **97.44%** (9,776 / 10,033)

## CPU Stress (Bcrypt)

| Metric                   |                       Value |
| :----------------------- | --------------------------: |
| Total Requests           |                       2,474 |
| Throughput (RPS)         |                    20 req/s |
| Max VUs                  |                       1,000 |
| Error Rate               |            0.00% (0 failed) |
| Checks Pass Rate         |                     100.00% |
| Data Received            |       459.04 KB (3.67 KB/s) |
| Data Sent                |       643.33 KB (5.15 KB/s) |
| Latency Avg              |                     18.57 s |
| Latency Median (p50)     |                     17.28 s |
| Latency p90              |                     37.23 s |
| Latency p95              |                     39.70 s |
| Latency p99              |                     43.03 s |
| Latency Max              |                     45.33 s |
| TTFB Avg / p95 / Max     | 18.57 s / 39.70 s / 45.33 s |
| TCP Connect Avg / Max    |          0.06 ms / 16.22 ms |
| Socket Blocked Avg / Max |          0.07 ms / 16.26 ms |

**Thresholds**

- ❌ `http_req_duration: p(95)<1500`
- ❌ `http_req_duration: p(99)<3000`
- ✅ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **100.00%** (2,474 / 2,474)

## Mixed Journey

| Metric                   |                     Value |
| :----------------------- | ------------------------: |
| Total Requests           |                    33,784 |
| Throughput (RPS)         |                 306 req/s |
| Max VUs                  |                     2,000 |
| Error Rate               |        1.85% (626 failed) |
| Checks Pass Rate         |                    98.15% |
| Data Received            |      7.19 GB (66.72 MB/s) |
| Data Sent                |      4.12 MB (38.19 KB/s) |
| Latency Avg              |                    1.34 s |
| Latency Median (p50)     |                 236.90 ms |
| Latency p90              |                    1.95 s |
| Latency p95              |                    2.72 s |
| Latency p99              |                   46.18 s |
| Latency Max              |                   52.81 s |
| TTFB Avg / p95 / Max     | 1.34 s / 2.72 s / 52.81 s |
| TCP Connect Avg / Max    |        80.24 ms / 19.75 s |
| Socket Blocked Avg / Max |        80.25 ms / 19.75 s |

**Thresholds**

- ❌ `http_req_duration: p(95)<300`
- ❌ `http_req_duration: p(99)<600`
- ❌ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **92.63%** (7,869 / 8,495)
- `GET /users/:id status 200`: **100.00%** (8,478 / 8,478)
- `GET /posts?userId status 200`: **100.00%** (8,454 / 8,454)
- `POST /posts status 201`: **100.00%** (8,357 / 8,357)

---

_Generated by `tests/reports/generate-report.js`_
