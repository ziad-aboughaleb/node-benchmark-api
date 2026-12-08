import http from "k6/http";
import { check } from "k6";
import { BASE_URL, JSON_HEADERS } from "./config.js";

export const options = {
  discardResponseBodies: true,
  stages: [
    { duration: "10s", target: 50 },
    { duration: "20s", target: 200 },
    { duration: "20s", target: 500 },
    { duration: "30s", target: 1000 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_duration: [
      { threshold: "p(95)<1500", abortOnFail: true, delayAbortEval: "10s" },
      { threshold: "p(99)<3000", abortOnFail: true, delayAbortEval: "10s" },
    ],
    http_req_failed: [
      { threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "10s" },
    ],
  },
};

export default function () {
  const email = `test_${__VU}_${__ITER}_${Date.now()}@example.com`;
  const payload = JSON.stringify({
    name: "Test User",
    email,
    password: "supersecretpassword",
  });

  const res = http.post(`${BASE_URL}/users`, payload, {
    ...JSON_HEADERS,
    tags: { name: "POST /users (Bcrypt)" },
  });
  check(res, { "status is 201": (r) => r.status === 201 });
}
