# Benchmark Report #6

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     3,955,051 | 🟢 +2342.0% |
| Throughput (RPS)         |                  52,733 req/s | 🟢 +1395.2% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.59 GB (21.69 MB/s) |           — |
| Data Sent                |         429.94 MB (5.73 MB/s) |           — |
| Latency Avg              |                      21.99 ms |   🟢 -81.2% |
| Latency Median (p50)     |                      17.90 ms |   🟢 -82.3% |
| Latency p90              |                      36.87 ms |   🟢 -74.4% |
| Latency p95              |                      42.72 ms |   🟢 -71.7% |
| Latency p99              |                      62.27 ms |   🟢 -62.5% |
| Latency Max              |                       13.76 s |   🟢 -49.6% |
| TTFB Avg / p95 / Max     | 21.96 ms / 42.63 ms / 13.76 s |   🟢 -81.2% |
| TCP Connect Avg / Max    |            0.00 ms / 29.86 ms |   🟢 -35.8% |
| Socket Blocked Avg / Max |            0.00 ms / 29.92 ms |    🟢 -6.5% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **100.00%** (3,955,051 / 3,955,051)

## Write Stress

| Metric                   |                        Value |  vs Baseline |
| :----------------------- | ---------------------------: | -----------: |
| Total Requests           |                      922,962 | 🟢 +32025.4% |
| Throughput (RPS)         |                 16,992 req/s |  🟢 +6965.4% |
| Max VUs                  |                        1,000 |            — |
| Error Rate               |             0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                      100.00% |         0.0% |
| Data Received            |        283.13 MB (5.21 MB/s) |            — |
| Data Sent                |        196.22 MB (3.61 MB/s) |            — |
| Latency Avg              |                     16.83 ms |    🟢 -85.5% |
| Latency Median (p50)     |                      5.76 ms |    🟢 -95.0% |
| Latency p90              |                     21.82 ms |    🟢 -87.1% |
| Latency p95              |                     27.04 ms |    🟢 -85.2% |
| Latency p99              |                    489.25 ms |    🔴 +55.8% |
| Latency Max              |                       6.22 s |   🔴 +106.6% |
| TTFB Avg / p95 / Max     | 16.81 ms / 27.02 ms / 6.22 s |    🟢 -85.5% |
| TCP Connect Avg / Max    |           0.00 ms / 11.53 ms |    🟢 -94.8% |
| Socket Blocked Avg / Max |           0.00 ms / 11.56 ms |    🟢 -83.0% |

**Thresholds**

- ✅ `http_req_duration: p(95)<150`
- ❌ `http_req_duration: p(99)<350`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `status is 201`: **100.00%** (922,962 / 922,962)

## CPU Stress (Bcrypt)

| Metric                   |                         Value |   vs Baseline |
| :----------------------- | ----------------------------: | ------------: |
| Total Requests           |                        17,204 |   🟢 +6950.8% |
| Throughput (RPS)         |                   1,079 req/s |   🟢 +5185.0% |
| Max VUs                  |                         1,000 |             — |
| Error Rate               |        92.68% (15,945 failed) | 🔴 +92.68 pts |
| Checks Pass Rate         |                         7.32% |     🔴 -92.7% |
| Data Received            |         3.94 MB (253.11 KB/s) |             — |
| Data Sent                |         3.78 MB (243.11 KB/s) |             — |
| Latency Avg              |                      35.20 ms |     🟢 -97.0% |
| Latency Median (p50)     |                       0.13 ms |    🟢 -100.0% |
| Latency p90              |                       0.71 ms |    🟢 -100.0% |
| Latency p95              |                     293.13 ms |     🟢 -86.2% |
| Latency p99              |                     833.95 ms |     🟢 -62.4% |
| Latency Max              |                        1.34 s |     🟢 -40.6% |
| TTFB Avg / p95 / Max     | 35.17 ms / 293.06 ms / 1.34 s |     🟢 -97.0% |
| TCP Connect Avg / Max    |             0.00 ms / 0.46 ms |     🟢 -98.0% |
| Socket Blocked Avg / Max |             0.00 ms / 0.62 ms |     🟢 -94.1% |

**Thresholds**

- ❌ `http_req_failed: rate<0.05`
- ✅ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`

**Checks**

- `status is 201`: **7.32%** (1,259 / 17,203)

## Mixed Journey

| Metric                   |                        Value | vs Baseline |
| :----------------------- | ---------------------------: | ----------: |
| Total Requests           |                       67,556 | 🟢 +3577.5% |
| Throughput (RPS)         |                    715 req/s |  🟢 +596.2% |
| Max VUs                  |                        2,000 |           — |
| Error Rate               |             0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                      100.00% |        0.0% |
| Data Received            |       15.32 GB (165.92 MB/s) |           — |
| Data Sent                |         8.37 MB (90.66 KB/s) |           — |
| Latency Avg              |                      0.68 ms |   🟢 -98.9% |
| Latency Median (p50)     |                      0.47 ms |   🟢 -92.3% |
| Latency p90              |                      1.23 ms |   🟢 -99.6% |
| Latency p95              |                      1.63 ms |   🟢 -99.6% |
| Latency p99              |                      3.18 ms |   🟢 -99.5% |
| Latency Max              |                     64.15 ms |   🟢 -94.4% |
| TTFB Avg / p95 / Max     | 0.55 ms / 1.40 ms / 63.77 ms |   🟢 -99.1% |
| TCP Connect Avg / Max    |           0.01 ms / 11.36 ms |   🟢 -87.0% |
| Socket Blocked Avg / Max |           0.01 ms / 11.43 ms |   🟢 -80.0% |

**Thresholds**

- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **100.00%** (16,889 / 16,889)
- `GET /users/:id status 200`: **100.00%** (16,889 / 16,889)
- `GET /posts?userId status 200`: **100.00%** (16,889 / 16,889)
- `POST /posts status 201`: **100.00%** (16,889 / 16,889)

---

_Generated by `tests/reports/generate-report.js`_
