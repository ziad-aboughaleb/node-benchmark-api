import http from "k6/http";
import { check } from "k6";
import { BASE_URL, JSON_HEADERS, randomUserId } from "./config.js";

export const options = {
  discardResponseBodies: true,
  stages: [
    { duration: "10s", target: 200 },
    { duration: "20s", target: 1000 },
    { duration: "30s", target: 2500 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_duration: [
      { threshold: "p(95)<150", abortOnFail: true, delayAbortEval: "10s" },
      { threshold: "p(99)<300", abortOnFail: true, delayAbortEval: "10s" },
    ],
    http_req_failed: [
      { threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "10s" },
    ],
  },
};

export default function () {
  const roll = Math.random();
  let url;
  let name;

  if (roll < 0.7) {
    url = `${BASE_URL}/users/${randomUserId()}`;
    name = "GET /users/:id (PK lookup)";
  } else {
    url = `${BASE_URL}/posts?userId=${randomUserId()}`;
    name = "GET /posts?userId=:id (FK scan)";
  }

  const res = http.get(url, { ...JSON_HEADERS, tags: { name } });
  check(res, { "status is 200": (r) => r.status === 200 });
}
