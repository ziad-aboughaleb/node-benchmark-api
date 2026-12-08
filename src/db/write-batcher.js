import db from "./index.js";

const MAX_BATCH_SIZE = 100;
let queue = [];
let flushScheduled = false;

const runBatchTx = db.transaction((batch) => {
  const results = new Array(batch.length);
  for (let i = 0; i < batch.length; i++) {
    results[i] = batch[i].fn();
  }
  return results;
});

function flush() {
  flushScheduled = false;
  if (queue.length === 0) return;

  const batch = queue;
  queue = [];

  try {
    const results = runBatchTx(batch);
    for (let i = 0; i < batch.length; i++) {
      batch[i].resolve(results[i]);
    }
  } catch {
    for (let i = 0; i < batch.length; i++) {
      try {
        batch[i].resolve(batch[i].fn());
      } catch (itemErr) {
        batch[i].reject(itemErr);
      }
    }
  }
}

export function enqueueWrite(fn) {
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject });

    if (queue.length >= MAX_BATCH_SIZE) {
      flush();
    } else if (!flushScheduled) {
      flushScheduled = true;
      setImmediate(flush);
    }
  });
}
