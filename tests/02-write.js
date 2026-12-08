import http from "k6/http";
import { check } from "k6";
import { BASE_URL, JSON_HEADERS, randomUserId } from "./config.js";

export const options = {
  discardResponseBodies: true,
  stages: [
    { duration: "10s", target: 50 },
    { duration: "20s", target: 250 },
    { duration: "30s", target: 1000 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_duration: [
      { threshold: "p(95)<150", abortOnFail: true, delayAbortEval: "10s" },
      { threshold: "p(99)<350", abortOnFail: true, delayAbortEval: "10s" },
    ],
    http_req_failed: [
      { threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "10s" },
    ],
  },
};

export default function () {
  const payload = JSON.stringify({
    userId: randomUserId(),
    title: `Benchmark Post ${__VU}-${__ITER}`,
    body: "Automated k6 write load test payload.",
  });

  const res = http.post(`${BASE_URL}/posts`, payload, {
    ...JSON_HEADERS,
    tags: { name: "POST /posts" },
  });
  check(res, { "status is 201": (r) => r.status === 201 });
}
