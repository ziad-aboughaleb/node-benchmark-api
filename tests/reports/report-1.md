# Benchmark Report #1

**Run Date:** 2026-12-08  
**Node.js Version:** v26.13.1  
**Compared Against:** Baseline (`report-0.md`)

## Read Stress

| Metric                   |                         Value | vs Baseline |
| :----------------------- | ----------------------------: | ----------: |
| Total Requests           |                     4,389,527 | 🟢 +2610.2% |
| Throughput (RPS)         |                  58,526 req/s | 🟢 +1559.4% |
| Max VUs                  |                         2,500 |           — |
| Error Rate               |              0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                       100.00% |        0.0% |
| Data Received            |          1.84 GB (25.13 MB/s) |           — |
| Data Sent                |         477.18 MB (6.36 MB/s) |           — |
| Latency Avg              |                      19.61 ms |   🟢 -83.2% |
| Latency Median (p50)     |                      17.07 ms |   🟢 -83.2% |
| Latency p90              |                      33.95 ms |   🟢 -76.4% |
| Latency p95              |                      39.19 ms |   🟢 -74.0% |
| Latency p99              |                      56.60 ms |   🟢 -66.0% |
| Latency Max              |                       11.75 s |   🟢 -56.9% |
| TTFB Avg / p95 / Max     | 19.58 ms / 39.13 ms / 11.75 s |   🟢 -83.2% |
| TCP Connect Avg / Max    |            0.00 ms / 36.55 ms |   🟢 -47.9% |
| Socket Blocked Avg / Max |            0.00 ms / 36.76 ms |   🟢 -18.9% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<300`

**Checks**

- `status is 200`: **100.00%** (4,389,527 / 4,389,527)

## Write Stress

| Metric                   |                          Value |  vs Baseline |
| :----------------------- | -----------------------------: | -----------: |
| Total Requests           |                        592,078 | 🟢 +20508.4% |
| Throughput (RPS)         |                    7,891 req/s |  🟢 +3181.3% |
| Max VUs                  |                          1,000 |            — |
| Error Rate               |               0.00% (0 failed) |         0.0% |
| Checks Pass Rate         |                        100.00% |         0.0% |
| Data Received            |          107.80 MB (1.44 MB/s) |            — |
| Data Sent                |          125.62 MB (1.67 MB/s) |            — |
| Latency Avg              |                       55.53 ms |    🟢 -52.1% |
| Latency Median (p50)     |                       13.75 ms |    🟢 -88.0% |
| Latency p90              |                      124.83 ms |    🟢 -26.4% |
| Latency p95              |                      137.92 ms |    🟢 -24.4% |
| Latency p99              |                      197.09 ms |    🟢 -37.2% |
| Latency Max              |                        21.53 s |   🔴 +614.9% |
| TTFB Avg / p95 / Max     | 55.51 ms / 137.89 ms / 21.53 s |    🟢 -52.1% |
| TCP Connect Avg / Max    |              0.00 ms / 9.58 ms |    🟢 -90.4% |
| Socket Blocked Avg / Max |              0.00 ms / 9.64 ms |    🟢 -80.7% |

**Thresholds**

- ✅ `http_req_failed: rate<0.01`
- ✅ `http_req_duration: p(95)<150`
- ✅ `http_req_duration: p(99)<350`

**Checks**

- `status is 201`: **100.00%** (592,078 / 592,078)

## CPU Stress (Bcrypt)

| Metric                   |                    Value | vs Baseline |
| :----------------------- | -----------------------: | ----------: |
| Total Requests           |                      250 |    🟢 +2.5% |
| Throughput (RPS)         |                 21 req/s |    🟢 +2.5% |
| Max VUs                  |                    1,000 |           — |
| Error Rate               |         0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                  100.00% |        0.0% |
| Data Received            |     46.39 KB (3.88 KB/s) |           — |
| Data Sent                |     69.56 KB (5.82 KB/s) |           — |
| Latency Avg              |                   1.15 s |    🟢 -2.3% |
| Latency Median (p50)     |                   1.14 s |    🟢 -4.6% |
| Latency p90              |                   2.01 s |    🟢 -0.7% |
| Latency p95              |                   2.08 s |    🟢 -2.3% |
| Latency p99              |                   2.20 s |    🟢 -0.7% |
| Latency Max              |                   2.21 s |    🟢 -1.8% |
| TTFB Avg / p95 / Max     | 1.15 s / 2.08 s / 2.21 s |    🟢 -2.3% |
| TCP Connect Avg / Max    |        0.02 ms / 0.21 ms |   🟢 -23.1% |
| Socket Blocked Avg / Max |        0.03 ms / 0.28 ms |   🟢 -20.1% |

**Thresholds**

- ✅ `http_req_duration: p(99)<3000`
- ❌ `http_req_duration: p(95)<1500`
- ✅ `http_req_failed: rate<0.05`

**Checks**

- `status is 201`: **100.00%** (250 / 250)

## Mixed Journey

| Metric                   |                           Value | vs Baseline |
| :----------------------- | ------------------------------: | ----------: |
| Total Requests           |                          63,052 | 🟢 +3332.3% |
| Throughput (RPS)         |                       665 req/s |  🟢 +548.1% |
| Max VUs                  |                           2,000 |           — |
| Error Rate               |                0.00% (0 failed) |        0.0% |
| Checks Pass Rate         |                         100.00% |        0.0% |
| Data Received            |          14.30 GB (154.53 MB/s) |           — |
| Data Sent                |            7.81 MB (84.40 KB/s) |           — |
| Latency Avg              |                       123.60 ms |  🔴 +105.2% |
| Latency Median (p50)     |                        22.57 ms |  🔴 +266.9% |
| Latency p90              |                       223.34 ms |   🟢 -22.6% |
| Latency p95              |                       281.46 ms |   🟢 -37.6% |
| Latency p99              |                       401.13 ms |   🟢 -35.4% |
| Latency Max              |                         11.15 s |  🔴 +865.5% |
| TTFB Avg / p95 / Max     | 123.54 ms / 281.41 ms / 11.15 s |  🔴 +105.6% |
| TCP Connect Avg / Max    |               0.00 ms / 7.55 ms |   🟢 -90.2% |
| Socket Blocked Avg / Max |               0.01 ms / 7.59 ms |   🟢 -86.6% |

**Thresholds**

- ✅ `http_req_duration: p(95)<300`
- ✅ `http_req_duration: p(99)<600`
- ✅ `http_req_failed: rate<0.01`

**Checks**

- `GET /users status 200`: **100.00%** (15,763 / 15,763)
- `GET /users/:id status 200`: **100.00%** (15,763 / 15,763)
- `GET /posts?userId status 200`: **100.00%** (15,763 / 15,763)
- `POST /posts status 201`: **100.00%** (15,763 / 15,763)

---

_Generated by `tests/reports/generate-report.js`_
