import http from "k6/http";
import { check, group, sleep } from "k6";
import { BASE_URL, JSON_HEADERS, randomUserId } from "./config.js";

export const options = {
  discardResponseBodies: true,
  stages: [
    { duration: "15s", target: 200 },
    { duration: "30s", target: 1000 },
    { duration: "30s", target: 2000 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_duration: [
      { threshold: "p(95)<300", abortOnFail: true, delayAbortEval: "10s" },
      { threshold: "p(99)<600", abortOnFail: true, delayAbortEval: "10s" },
    ],
    http_req_failed: [
      { threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "10s" },
    ],
  },
};

export default function () {
  const userId = randomUserId();

  group("User Journey Flow", () => {
    let res = http.get(`${BASE_URL}/users`, {
      ...JSON_HEADERS,
      tags: { name: "GET /users (list all)" },
    });
    check(res, { "GET /users status 200": (r) => r.status === 200 });
    sleep(1);

    res = http.get(`${BASE_URL}/users/${userId}`, {
      ...JSON_HEADERS,
      tags: { name: "GET /users/:id" },
    });
    check(res, { "GET /users/:id status 200": (r) => r.status === 200 });
    sleep(1);

    res = http.get(`${BASE_URL}/posts?userId=${userId}`, {
      ...JSON_HEADERS,
      tags: { name: "GET /posts?userId" },
    });
    check(res, { "GET /posts?userId status 200": (r) => r.status === 200 });
    sleep(2);

    const payload = JSON.stringify({
      userId,
      title: "Hello",
      body: "Just visiting",
    });
    res = http.post(`${BASE_URL}/posts`, payload, {
      ...JSON_HEADERS,
      tags: { name: "POST /posts" },
    });
    check(res, { "POST /posts status 201": (r) => r.status === 201 });
    sleep(1);
  });
}
