# Benchmark Report #3

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     4,677,158 | 🟢 +2787.8% |
| Throughput (RPS)         |                  62,361 req/s | 🟢 +1668.2% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.88 GB (25.65 MB/s) |           — |
| Data Sent                |         508.44 MB (6.78 MB/s) |           — |
| Latency Avg              |                      18.32 ms |   🟢 -84.3% |
| Latency Median (p50)     |                      15.70 ms |   🟢 -84.5% |
| Latency p90              |                      32.12 ms |   🟢 -77.7% |
| Latency p95              |                      36.37 ms |   🟢 -75.9% |
| Latency p99              |                      54.13 ms |   🟢 -67.4% |
| Latency Max              |                       10.62 s |   🟢 -61.1% |
| TTFB Avg / p95 / Max     | 18.29 ms / 36.31 ms / 10.62 s |   🟢 -84.3% |
| TCP Connect Avg / Max    |            0.00 ms / 29.20 ms |   🟢 -57.3% |
| Socket Blocked Avg / Max |            0.00 ms / 31.75 ms |   🟢 -21.0% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(99)<300`
- ✅ `http_req_duration: p(95)<150`

**Checks**

- `status is 200`: **100.00%** (4,677,158 / 4,677,158)

## Write Stress

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                        567,897 | 🟢 +19666.7% |
| Throughput (RPS)         |                    7,572 req/s |  🟢 +3048.4% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |               0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                        100.00% |         0.0% |
| Data Received            |          103.40 MB (1.38 MB/s) |            — |
| Data Sent                |          120.49 MB (1.61 MB/s) |            — |
| Latency Avg              |                       57.01 ms |    🟢 -50.9% |
| Latency Median (p50)     |                       41.66 ms |    🟢 -63.5% |
| Latency p90              |                      115.91 ms |    🟢 -31.7% |
| Latency p95              |                      132.42 ms |    🟢 -27.4% |
| Latency p99              |                      181.54 ms |    🟢 -42.2% |
| Latency Max              |                        19.97 s |   🔴 +563.2% |
| TTFB Avg / p95 / Max     | 57.00 ms / 132.40 ms / 19.97 s |    🟢 -50.8% |
| TCP Connect Avg / Max    |              0.00 ms / 8.80 ms |    🟢 -90.7% |
| Socket Blocked Avg / Max |              0.00 ms / 8.85 ms |    🟢 -81.4% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (567,897 / 567,897)

## CPU Stress (Bcrypt)

| Metric                   |                    Value | vs Baseline |
| :----------------------- | -----------------------: | ----------: |
| Total Requests           |                      251 |    🟢 +2.9% |
| Throughput (RPS)         |                 21 req/s |    🟢 +2.9% |
| Max VUs                  |                    1,000 |           — |
| Error Rate               |         0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                  100.00% |        0.0% |
| Data Received            |     46.57 KB (3.90 KB/s) |           — |
| Data Sent                |     69.74 KB (5.84 KB/s) |           — |
| Latency Avg              |                   1.15 s |    🟢 -2.3% |
| Latency Median (p50)     |                   1.14 s |    🟢 -4.7% |
| Latency p90              |                   2.01 s |    🟢 -0.4% |
| Latency p95              |                   2.07 s |    🟢 -3.0% |
| Latency p99              |                   2.20 s |    🟢 -0.9% |
| Latency Max              |                   2.20 s |    🟢 -2.2% |
| TTFB Avg / p95 / Max     | 1.15 s / 2.07 s / 2.20 s |    🟢 -2.3% |
| TCP Connect Avg / Max    |        0.02 ms / 0.21 ms |   🟢 -34.1% |
| Socket Blocked Avg / Max |        0.03 ms / 0.27 ms |   🟢 -30.5% |

**Thresholds**

- ✅ `http_req_failed: rate<0.05`
- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_duration: p(99)<3000`

**Checks**

- `status is 201`: **100.00%** (251 / 251)

## Mixed Journey

| Metric                   |                        Value | vs Baseline |
| :----------------------- | ---------------------------: | ----------: |
| Total Requests           |                       67,540 | 🟢 +3576.6% |
| Throughput (RPS)         |                    714 req/s |  🟢 +595.9% |
| Max VUs                  |                        2,000 |           — |
| Error Rate               |             0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                      100.00% |        0.0% |
| Data Received            |       15.32 GB (165.89 MB/s) |           — |
| Data Sent                |         8.37 MB (90.62 KB/s) |           — |
| Latency Avg              |                      1.04 ms |   🟢 -98.3% |
| Latency Median (p50)     |                      0.68 ms |   🟢 -89.0% |
| Latency p90              |                      1.92 ms |   🟢 -99.3% |
| Latency p95              |                      2.71 ms |   🟢 -99.4% |
| Latency p99              |                      8.40 ms |   🟢 -98.6% |
| Latency Max              |                     22.24 ms |   🟢 -98.1% |
| TTFB Avg / p95 / Max     | 0.86 ms / 2.46 ms / 22.16 ms |   🟢 -98.6% |
| TCP Connect Avg / Max    |           0.01 ms / 13.52 ms |   🟢 -83.2% |
| Socket Blocked Avg / Max |           0.02 ms / 13.61 ms |   🟢 -74.1% |

**Thresholds**

- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **100.00%** (16,885 / 16,885)
- `GET /users/:id status 200`: **100.00%** (16,885 / 16,885)
- `GET /posts?userId status 200`: **100.00%** (16,885 / 16,885)
- `POST /posts status 201`: **100.00%** (16,885 / 16,885)

---

_Generated by `tests/reports/generate-report.js`_
