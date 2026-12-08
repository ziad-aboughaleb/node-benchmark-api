# Benchmark Report #5

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     4,117,921 | 🟢 +2442.5% |
| Throughput (RPS)         |                  54,905 req/s | 🟢 +1456.8% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.65 GB (22.59 MB/s) |           — |
| Data Sent                |         447.66 MB (5.97 MB/s) |           — |
| Latency Avg              |                      21.07 ms |   🟢 -81.9% |
| Latency Median (p50)     |                      16.41 ms |   🟢 -83.8% |
| Latency p90              |                      36.67 ms |   🟢 -74.5% |
| Latency p95              |                      42.31 ms |   🟢 -72.0% |
| Latency p99              |                      62.96 ms |   🟢 -62.1% |
| Latency Max              |                       13.62 s |   🟢 -50.1% |
| TTFB Avg / p95 / Max     | 21.04 ms / 42.22 ms / 13.62 s |   🟢 -82.0% |
| TCP Connect Avg / Max    |            0.00 ms / 37.00 ms |   🟢 -34.2% |
| Socket Blocked Avg / Max |            0.00 ms / 37.15 ms |    🟢 -9.2% |

**Thresholds**

- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `status is 200`: **100.00%** (4,117,921 / 4,117,921)

## Write Stress

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                        531,760 | 🟢 +18408.9% |
| Throughput (RPS)         |                    9,147 req/s |  🟢 +3703.6% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |               0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                        100.00% |         0.0% |
| Data Received            |          162.96 MB (2.80 MB/s) |            — |
| Data Sent                |          113.00 MB (1.94 MB/s) |            — |
| Latency Avg              |                       32.40 ms |    🟢 -72.1% |
| Latency Median (p50)     |                        5.20 ms |    🟢 -95.4% |
| Latency p90              |                      105.23 ms |    🟢 -38.0% |
| Latency p95              |                      127.94 ms |    🟢 -29.8% |
| Latency p99              |                      352.89 ms |    🔴 +12.4% |
| Latency Max              |                        14.23 s |   🔴 +372.4% |
| TTFB Avg / p95 / Max     | 32.37 ms / 127.91 ms / 14.23 s |    🟢 -72.1% |
| TCP Connect Avg / Max    |              0.00 ms / 9.49 ms |    🟢 -92.0% |
| Socket Blocked Avg / Max |              0.00 ms / 9.54 ms |    🟢 -77.3% |

**Thresholds**

- ✅ `http_req_duration: p(95)<150`
- ❌ `http_req_duration: p(99)<350`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `status is 201`: **100.00%** (531,760 / 531,760)

## CPU Stress (Bcrypt)

| Metric                   |                       Value | vs Baseline |
| :----------------------- | --------------------------: | ----------: |
| Total Requests           |                       1,950 |  🟢 +699.2% |
| Throughput (RPS)         |                    81 req/s |  🟢 +298.8% |
| Max VUs                  |                       1,000 |           — |
| Error Rate               |            0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                     100.00% |        0.0% |
| Data Received            |      361.82 KB (15.11 KB/s) |           — |
| Data Sent                |      467.99 KB (19.54 KB/s) |           — |
| Latency Avg              |                   790.00 ms |   🟢 -33.0% |
| Latency Median (p50)     |                   804.27 ms |   🟢 -32.8% |
| Latency p90              |                      1.51 s |   🟢 -25.4% |
| Latency p95              |                      1.60 s |   🟢 -24.8% |
| Latency p99              |                      1.65 s |   🟢 -25.5% |
| Latency Max              |                      1.75 s |   🟢 -22.5% |
| TTFB Avg / p95 / Max     | 789.95 ms / 1.60 s / 1.75 s |   🟢 -33.0% |
| TCP Connect Avg / Max    |           0.01 ms / 3.69 ms |   🟢 -63.5% |
| Socket Blocked Avg / Max |           0.02 ms / 3.74 ms |   🟢 -59.7% |

**Thresholds**

- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`
- ✅ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **100.00%** (1,950 / 1,950)

## Mixed Journey

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                        67,552 | 🟢 +3577.3% |
| Throughput (RPS)         |                     715 req/s |  🟢 +596.2% |
| Max VUs                  |                         2,000 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |        15.44 GB (167.25 MB/s) |           — |
| Data Sent                |          8.37 MB (90.66 KB/s) |           — |
| Latency Avg              |                       0.68 ms |   🟢 -98.9% |
| Latency Median (p50)     |                       0.44 ms |   🟢 -92.8% |
| Latency p90              |                       1.31 ms |   🟢 -99.5% |
| Latency p95              |                       1.87 ms |   🟢 -99.6% |
| Latency p99              |                       4.63 ms |   🟢 -99.3% |
| Latency Max              |                     157.80 ms |   🟢 -86.3% |
| TTFB Avg / p95 / Max     | 0.55 ms / 1.63 ms / 150.84 ms |   🟢 -99.1% |
| TCP Connect Avg / Max    |            0.01 ms / 12.85 ms |   🟢 -87.7% |
| Socket Blocked Avg / Max |            0.01 ms / 12.92 ms |   🟢 -81.3% |

**Thresholds**

- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **100.00%** (16,888 / 16,888)
- `GET /users/:id status 200`: **100.00%** (16,888 / 16,888)
- `GET /posts?userId status 200`: **100.00%** (16,888 / 16,888)
- `POST /posts status 201`: **100.00%** (16,888 / 16,888)

---

_Generated by `tests/reports/generate-report.js`_
