export const BASE_URL = "http://localhost:3000";

export const JSON_HEADERS = {
  headers: {
    "Content-Type": "application/json",
  },
};

export function randomUserId() {
  return Math.floor(Math.random() * 10000) + 1;
}
