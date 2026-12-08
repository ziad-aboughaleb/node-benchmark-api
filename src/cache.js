class PreSerializedCache {
  constructor(maxEntries = 15000) {
    this.maxEntries = maxEntries;
    this.store = new Map();
  }

  get(key) {
    const buf = this.store.get(key);
    if (buf === undefined) return null;
    this.store.delete(key);
    this.store.set(key, buf);
    return buf;
  }

  setBuffer(key, buf) {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      this.store.delete(oldestKey);
    }
    this.store.set(key, buf);
    return buf;
  }

  setJson(key, data) {
    return this.setBuffer(key, Buffer.from(JSON.stringify(data)));
  }

  delete(key) {
    this.store.delete(key);
  }
}

export const responseCache = new PreSerializedCache(15000);
