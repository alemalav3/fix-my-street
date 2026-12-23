// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.

type Entry<V> = [string, V];

export class HashTable<V> {
  private buckets: Array<Entry<V>[]>;
  private count = 0;
  private readonly loadFactorThreshold = 0.75;

  constructor(initialCapacity = 64) {
    const capacity = Math.max(1, initialCapacity);
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private hash(key: string): number {
    // Hash djb2 con mezcla sin signo para evitar índices negativos
    let h = 5381;
    for (let i = 0; i < key.length; i++) {
      h = ((h << 5) + h + key.charCodeAt(i)) >>> 0;
    }
    return h % this.buckets.length;
  }

  private rehash(): void {
    const oldBuckets = this.buckets;
    this.buckets = Array.from({ length: oldBuckets.length * 2 }, () => []);
    this.count = 0;

    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  set(key: string, value: V): void {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket[i][1] = value;
        return;
      }
    }

    bucket.push([key, value]);
    this.count++;

    if (this.count / this.buckets.length > this.loadFactorThreshold) {
      this.rehash();
    }
  }

  get(key: string): V | undefined {
    const bucket = this.buckets[this.hash(key)];
    for (const [k, v] of bucket) {
      if (k === key) return v;
    }
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const bucket = this.buckets[this.hash(key)];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.count--;
        return true;
      }
    }
    return false;
  }

  get size(): number {
    return this.count;
  }
}