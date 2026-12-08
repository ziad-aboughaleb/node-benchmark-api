# Benchmark Report #4

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     4,198,798 | 🟢 +2492.5% |
| Throughput (RPS)         |                  55,983 req/s | 🟢 +1487.3% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.69 GB (23.02 MB/s) |           — |
| Data Sent                |         456.44 MB (6.09 MB/s) |           — |
| Latency Avg              |                      20.56 ms |   🟢 -82.4% |
| Latency Median (p50)     |                      17.46 ms |   🟢 -82.8% |
| Latency p90              |                      36.07 ms |   🟢 -74.9% |
| Latency p95              |                      42.79 ms |   🟢 -71.7% |
| Latency p99              |                      59.36 ms |   🟢 -64.3% |
| Latency Max              |                       12.53 s |   🟢 -54.1% |
| TTFB Avg / p95 / Max     | 20.53 ms / 42.72 ms / 12.53 s |   🟢 -82.4% |
| TCP Connect Avg / Max    |            0.00 ms / 33.72 ms |   🟢 -43.4% |
| Socket Blocked Avg / Max |            0.00 ms / 33.96 ms |   🟢 -14.3% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **100.00%** (4,198,798 / 4,198,798)

## Write Stress

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                        745,420 | 🟢 +25845.7% |
| Throughput (RPS)         |                    9,929 req/s |  🟢 +4028.7% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |               0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                        100.00% |         0.0% |
| Data Received            |          228.57 MB (3.04 MB/s) |            — |
| Data Sent                |          158.24 MB (2.11 MB/s) |            — |
| Latency Avg              |                       42.08 ms |    🟢 -63.7% |
| Latency Median (p50)     |                       11.79 ms |    🟢 -89.7% |
| Latency p90              |                      120.98 ms |    🟢 -28.7% |
| Latency p95              |                      133.62 ms |    🟢 -26.7% |
| Latency p99              |                      174.78 ms |    🟢 -44.3% |
| Latency Max              |                        15.57 s |   🔴 +417.1% |
| TTFB Avg / p95 / Max     | 42.06 ms / 133.57 ms / 15.57 s |    🟢 -63.7% |
| TCP Connect Avg / Max    |              0.00 ms / 9.31 ms |    🟢 -91.2% |
| Socket Blocked Avg / Max |              0.00 ms / 9.43 ms |    🟢 -76.2% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (745,420 / 745,420)

## CPU Stress (Bcrypt)

| Metric                   |                    Value | vs Baseline |
| :----------------------- | -----------------------: | ----------: |
| Total Requests           |                      248 |    🟢 +1.6% |
| Throughput (RPS)         |                 21 req/s |    🟢 +1.8% |
| Max VUs                  |                    1,000 |           — |
| Error Rate               |         0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                  100.00% |        0.0% |
| Data Received            |     46.02 KB (3.86 KB/s) |           — |
| Data Sent                |     69.10 KB (5.79 KB/s) |           — |
| Latency Avg              |                   1.17 s |    🟢 -1.0% |
| Latency Median (p50)     |                   1.14 s |    🟢 -4.7% |
| Latency p90              |                   2.04 s |    🔴 +0.7% |
| Latency p95              |                   2.12 s |    🟢 -0.7% |
| Latency p99              |                   2.22 s |        0.0% |
| Latency Max              |                   2.24 s |    🟢 -0.8% |
| TTFB Avg / p95 / Max     | 1.17 s / 2.12 s / 2.24 s |    🟢 -1.0% |
| TCP Connect Avg / Max    |        0.03 ms / 0.69 ms |   🟢 -18.7% |
| Socket Blocked Avg / Max |        0.04 ms / 1.14 ms |   🟢 -12.6% |

**Thresholds**

- ✅ `http_req_failed: rate<0.05`
- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`

**Checks**

- `status is 201`: **100.00%** (248 / 248)

## Mixed Journey

| Metric                   |                        Value | vs Baseline |
| :----------------------- | ---------------------------: | ----------: |
| Total Requests           |                       67,548 | 🟢 +3577.1% |
| Throughput (RPS)         |                    714 req/s |  🟢 +596.0% |
| Max VUs                  |                        2,000 |           — |
| Error Rate               |             0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                      100.00% |        0.0% |
| Data Received            |       15.33 GB (165.97 MB/s) |           — |
| Data Sent                |         8.37 MB (90.63 KB/s) |           — |
| Latency Avg              |                      0.85 ms |   🟢 -98.6% |
| Latency Median (p50)     |                      0.57 ms |   🟢 -90.7% |
| Latency p90              |                      1.66 ms |   🟢 -99.4% |
| Latency p95              |                      2.29 ms |   🟢 -99.5% |
| Latency p99              |                      5.07 ms |   🟢 -99.2% |
| Latency Max              |                     23.24 ms |   🟢 -98.0% |
| TTFB Avg / p95 / Max     | 0.68 ms / 2.03 ms / 18.25 ms |   🟢 -98.9% |
| TCP Connect Avg / Max    |           0.01 ms / 12.70 ms |   🟢 -85.2% |
| Socket Blocked Avg / Max |           0.01 ms / 12.76 ms |   🟢 -77.0% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`

**Checks**

- `GET /users status 200`: **100.00%** (16,887 / 16,887)
- `GET /users/:id status 200`: **100.00%** (16,887 / 16,887)
- `GET /posts?userId status 200`: **100.00%** (16,887 / 16,887)
- `POST /posts status 201`: **100.00%** (16,887 / 16,887)

---

_Generated by `tests/reports/generate-report.js`_
