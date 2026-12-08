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
    http_req_duration: ["p(95)<150", "p(99)<350"],
    http_req_failed: ["rate<0.01"],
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
