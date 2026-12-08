# Benchmark Report #7

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                          Value | vs Baseline |
| :----------------------- | -----------------------------: | ----------: |
| Total Requests           |                      5,270,316 | 🟢 +3154.0% |
| Throughput (RPS)         |                   70,269 req/s | 🟢 +1892.4% |
| Max VUs                  |                          2,500 |           — |
| Error Rate               |               0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                        100.00% |        0.0% |
| Data Received            |           2.12 GB (28.91 MB/s) |           — |
| Data Sent                |          572.93 MB (7.64 MB/s) |           — |
| Latency Avg              |                        9.55 ms |   🟢 -91.8% |
| Latency Median (p50)     |                        7.02 ms |   🟢 -93.1% |
| Latency p90              |                       21.01 ms |   🟢 -85.4% |
| Latency p95              |                       27.54 ms |   🟢 -81.8% |
| Latency p99              |                       48.05 ms |   🟢 -71.1% |
| Latency Max              |                      163.31 ms |   🟢 -99.4% |
| TTFB Avg / p95 / Max     | 9.43 ms / 27.23 ms / 163.24 ms |   🟢 -91.9% |
| TCP Connect Avg / Max    |             0.00 ms / 90.93 ms |  🔴 +321.7% |
| Socket Blocked Avg / Max |             0.01 ms / 91.06 ms |  🔴 +255.4% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **100.00%** (5,270,316 / 5,270,316)

## Write Stress

| Metric                   |                        Value |  vs Baseline |
| :----------------------- | ---------------------------: | -----------: |
| Total Requests           |                      534,226 | 🟢 +18494.7% |
| Throughput (RPS)         |                 11,578 req/s |  🟢 +4714.3% |
| Max VUs                  |                        1,000 |            — |
| Error Rate               |             0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                      100.00% |         0.0% |
| Data Received            |        163.76 MB (3.55 MB/s) |            — |
| Data Sent                |        113.51 MB (2.46 MB/s) |            — |
| Latency Avg              |                     19.31 ms |    🟢 -83.4% |
| Latency Median (p50)     |                      3.12 ms |    🟢 -97.3% |
| Latency p90              |                     29.78 ms |    🟢 -82.4% |
| Latency p95              |                     65.96 ms |    🟢 -63.8% |
| Latency p99              |                    431.43 ms |    🔴 +37.4% |
| Latency Max              |                       1.91 s |    🟢 -36.7% |
| TTFB Avg / p95 / Max     | 19.29 ms / 65.91 ms / 1.91 s |    🟢 -83.4% |
| TCP Connect Avg / Max    |           0.00 ms / 11.83 ms |    🟢 -92.2% |
| Socket Blocked Avg / Max |           0.00 ms / 11.87 ms |    🟢 -80.4% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ❌ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (534,226 / 534,226)

## CPU Stress (Bcrypt)

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                          5,851 |  🟢 +2298.0% |
| Throughput (RPS)         |                      209 req/s |   🟢 +925.2% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |             6.14% (359 failed) | 🔴 +6.14 pts |
| Checks Pass Rate         |                         93.86% |     🔴 -6.1% |
| Data Received            |           1.08 MB (39.53 KB/s) |            — |
| Data Sent                |           1.31 MB (48.18 KB/s) |            — |
| Latency Avg              |                      382.99 ms |    🟢 -67.5% |
| Latency Median (p50)     |                      316.50 ms |    🟢 -73.6% |
| Latency p90              |                      795.03 ms |    🟢 -60.7% |
| Latency p95              |                      905.26 ms |    🟢 -57.5% |
| Latency p99              |                         1.20 s |    🟢 -46.0% |
| Latency Max              |                         2.08 s |     🟢 -7.6% |
| TTFB Avg / p95 / Max     | 382.93 ms / 905.23 ms / 2.08 s |    🟢 -67.5% |
| TCP Connect Avg / Max    |             0.01 ms / 13.62 ms |    🟢 -63.6% |
| Socket Blocked Avg / Max |             0.02 ms / 13.67 ms |    🟢 -62.1% |

**Thresholds**

- ✅ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`
- ❌ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **93.86%** (5,492 / 5,851)

## Mixed Journey

| Metric                   |                        Value | vs Baseline |
| :----------------------- | ---------------------------: | ----------: |
| Total Requests           |                       67,556 | 🟢 +3577.5% |
| Throughput (RPS)         |                    715 req/s |  🟢 +596.2% |
| Max VUs                  |                        2,000 |           — |
| Error Rate               |             0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                      100.00% |        0.0% |
| Data Received            |       15.41 GB (166.87 MB/s) |           — |
| Data Sent                |         8.37 MB (90.65 KB/s) |           — |
| Latency Avg              |                      0.58 ms |   🟢 -99.0% |
| Latency Median (p50)     |                      0.45 ms |   🟢 -92.7% |
| Latency p90              |                      1.09 ms |   🟢 -99.6% |
| Latency p95              |                      1.52 ms |   🟢 -99.7% |
| Latency p99              |                      2.37 ms |   🟢 -99.6% |
| Latency Max              |                     30.79 ms |   🟢 -97.3% |
| TTFB Avg / p95 / Max     | 0.45 ms / 1.31 ms / 29.79 ms |   🟢 -99.2% |
| TCP Connect Avg / Max    |           0.00 ms / 16.82 ms |   🟢 -88.1% |
| Socket Blocked Avg / Max |           0.01 ms / 16.95 ms |   🟢 -82.2% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`

**Checks**

- `GET /users status 200`: **100.00%** (16,889 / 16,889)
- `GET /users/:id status 200`: **100.00%** (16,889 / 16,889)
- `GET /posts?userId status 200`: **100.00%** (16,889 / 16,889)
- `POST /posts status 201`: **100.00%** (16,889 / 16,889)

---

_Generated by `tests/reports/generate-report.js`_
