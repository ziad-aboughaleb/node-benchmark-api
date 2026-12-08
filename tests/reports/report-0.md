# Benchmark Report (Baseline)

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1

## Read Stress

| Metric                   |                           Value |
| :----------------------- | ------------------------------: |
| Total Requests           |                         161,962 |
| Throughput (RPS)         |                     3,527 req/s |
| Max VUs                  |                           2,500 |
| Error Rate               |                0.00% (0 failed) |
| Checks Pass Rate         |                         100.00% |
| Data Received            |            69.59 MB (1.52 MB/s) |
| Data Sent                |          17.73 MB (395.32 KB/s) |
| Latency Avg              |                       116.73 ms |
| Latency Median (p50)     |                       101.40 ms |
| Latency p90              |                       143.97 ms |
| Latency p95              |                       150.96 ms |
| Latency p99              |                       166.27 ms |
| Latency Max              |                         27.29 s |
| TTFB Avg / p95 / Max     | 116.71 ms / 150.94 ms / 27.29 s |
| TCP Connect Avg / Max    |              0.00 ms / 11.77 ms |
| Socket Blocked Avg / Max |              0.00 ms / 11.81 ms |

**Thresholds**

- ❌ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `status is 200`: **100.00%** (161,962 / 161,962)

## Write Stress

| Metric                   |                          Value |
| :----------------------- | -----------------------------: |
| Total Requests           |                          2,873 |
| Throughput (RPS)         |                      240 req/s |
| Max VUs                  |                          1,000 |
| Error Rate               |               0.00% (0 failed) |
| Checks Pass Rate         |                        100.00% |
| Data Received            |         533.08 KB (44.62 KB/s) |
| Data Sent                |         633.43 KB (53.02 KB/s) |
| Latency Avg              |                      116.02 ms |
| Latency Median (p50)     |                      114.18 ms |
| Latency p90              |                      169.67 ms |
| Latency p95              |                      182.38 ms |
| Latency p99              |                      314.04 ms |
| Latency Max              |                         3.01 s |
| TTFB Avg / p95 / Max     | 115.95 ms / 182.31 ms / 3.01 s |
| TCP Connect Avg / Max    |              0.00 ms / 0.43 ms |
| Socket Blocked Avg / Max |              0.01 ms / 0.69 ms |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ❌ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (2,873 / 2,873)

## CPU Stress (Bcrypt)

| Metric                   |                    Value |
| :----------------------- | -----------------------: |
| Total Requests           |                      244 |
| Throughput (RPS)         |                 20 req/s |
| Max VUs                  |                    1,000 |
| Error Rate               |         0.00% (0 failed) |
| Checks Pass Rate         |                  100.00% |
| Data Received            |     45.27 KB (3.79 KB/s) |
| Data Sent                |     68.21 KB (5.71 KB/s) |
| Latency Avg              |                   1.18 s |
| Latency Median (p50)     |                   1.20 s |
| Latency p90              |                   2.02 s |
| Latency p95              |                   2.13 s |
| Latency p99              |                   2.22 s |
| Latency Max              |                   2.25 s |
| TTFB Avg / p95 / Max     | 1.18 s / 2.13 s / 2.25 s |
| TCP Connect Avg / Max    |        0.03 ms / 1.73 ms |
| Socket Blocked Avg / Max |        0.04 ms / 1.95 ms |

**Thresholds**

- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`
- ✅ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **100.00%** (244 / 244)

## Mixed Journey

| Metric                   |                         Value |
| :----------------------- | ----------------------------: |
| Total Requests           |                         1,837 |
| Throughput (RPS)         |                     103 req/s |
| Max VUs                  |                         2,000 |
| Error Rate               |              0.00% (0 failed) |
| Checks Pass Rate         |                       100.00% |
| Data Received            |        530.30 MB (29.63 MB/s) |
| Data Sent                |        225.42 KB (12.59 KB/s) |
| Latency Avg              |                      60.23 ms |
| Latency Median (p50)     |                       6.15 ms |
| Latency p90              |                     288.52 ms |
| Latency p95              |                     451.35 ms |
| Latency p99              |                     620.51 ms |
| Latency Max              |                        1.16 s |
| TTFB Avg / p95 / Max     | 60.10 ms / 451.25 ms / 1.16 s |
| TCP Connect Avg / Max    |            0.04 ms / 10.30 ms |
| Socket Blocked Avg / Max |            0.06 ms / 10.34 ms |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ❌ `http_req_duration: p(95)<300`
- ❌ `http_req_duration: p(99)<600`

**Checks**

- `GET /users status 200`: **100.00%** (571 / 571)
- `GET /users/:id status 200`: **100.00%** (486 / 486)
- `GET /posts?userId status 200`: **100.00%** (426 / 426)
- `POST /posts status 201`: **100.00%** (354 / 354)

---

_Generated by `tests/reports/generate-report.js`_
