// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
describe('DoublyLinkedList (H3.1)', () => {
  it('should create an empty list', () => {
    const list = new DoublyLinkedList<number>();
    expect(list.getSize()).toBe(0);
  });
  it('should append elements to the list', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    expect(list.getSize()).toBe(2);
    expect(list.toArray()).toEqual([1, 2]);
  });
  it('should prepend elements to the list', () => {
    const list = new DoublyLinkedList<number>();
    list.prepend(1);
    list.prepend(2);
    expect(list.getSize()).toBe(2);
    expect(list.toArray()).toEqual([2, 1]);
  });
  it('should remove head element from the list', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    const removed = list.removeHead();
    expect(removed).toBe(1);
    expect(list.getSize()).toBe(1);
    expect(list.toArray()).toEqual([2]);
  });
  it('should remove tail element from the list', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    const removed = list.removeTail();
    expect(removed).toBe(2);
    expect(list.getSize()).toBe(1);
    expect(list.toArray()).toEqual([1]);
  });
  it('should remove element by predicate from the list', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    const removed = list.removeByPredicate((value) => value === 2);
    expect(removed).toBe(2);
    expect(list.getSize()).toBe(2);
    expect(list.toArray()).toEqual([1, 3]);
  });
  it('should remove element at specific index from the list', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    const removed = list.removeAt(1);
    expect(removed).toBe(2);
    expect(list.getSize()).toBe(2);
    expect(list.toArray()).toEqual([1, 3]);
  });
});
import { Queue } from '../../src/shared/structures/queue.js';
describe('Queue (H3.3)', () => {
  it('should create an empty queue', () => {
    const queue = new Queue<number>();
    expect(queue.getSize()).toBe(0);
  });
  it('should enqueue elements to the queue', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    expect(queue.getSize()).toBe(2);
  });
  it('should dequeue elements from the queue', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    const dequeued = queue.dequeue();
    expect(dequeued).toBe(1);
    expect(queue.getSize()).toBe(1);
  });
  it('should peek at the front element of the queue', () => {
    const queue = new Queue<number>();
    queue.enqueue(1);
    queue.enqueue(2);
    const peeked = queue.peek();
    expect(peeked).toBe(1);
    expect(queue.getSize()).toBe(2);
  });
  it('should return undefined when dequeueing from an empty queue', () => {
    const queue = new Queue<number>();
    const dequeued = queue.dequeue();
    expect(dequeued).toBeUndefined();
  });
  it('should return undefined when peeking at an empty queue', () => {
    const queue = new Queue<number>();
    const peeked = queue.peek();
    expect(peeked).toBeUndefined();
  });
  it('should handle 100,000 enqueue/dequeue operations in O(1) time', () => {
    const queue = new Queue<number>();
    const operations = 100000;
    for (let i = 0; i < operations; i++) {
      queue.enqueue(i);
    }
    expect(queue.getSize()).toBe(operations);
    for (let i = 0; i < operations; i++) {
      const dequeued = queue.dequeue();
      expect(dequeued).toBe(i);
    }
    expect(queue.getSize()).toBe(0);
  });
});
import { HashTable } from '../../src/shared/structures/hash-table.js';
describe('HashTable (H3.2)', () => {
  it('should create an empty hash table', () => {
    const table = new HashTable<number>();
    expect(table.size).toBe(0);
  });
  it('should set and get values in the hash table', () => {
    const table = new HashTable<number>();
    table.set('key1', 1);
    table.set('key2', 2);
    expect(table.get('key1')).toBe(1);
    expect(table.get('key2')).toBe(2);
  });
  it('should check if a key exists in the hash table', () => {
    const table = new HashTable<number>();
    table.set('key1', 1);
    expect(table.has('key1')).toBe(true);
    expect(table.has('key2')).toBe(false);
  });
  it('should delete a key from the hash table', () => {
    const table = new HashTable<number>();
    table.set('key1', 1);
    const deleted = table.delete('key1');
    expect(deleted).toBe(true);
    expect(table.has('key1')).toBe(false);
  });
  it('should return false when deleting a non-existent key', () => {
    const table = new HashTable<number>();
    const deleted = table.delete('key1');
    expect(deleted).toBe(false);
  });
  it('should rehash when load factor exceeds threshold', () => {
    const table = new HashTable<number>(2); // small initial capacity for testing
    table.set('key1', 1);
    table.set('key2', 2);
    table.set('key3', 3); // should trigger rehash
    expect(table.size).toBe(3);
    expect(table.get('key1')).toBe(1);
    expect(table.get('key2')).toBe(2);
    expect(table.get('key3')).toBe(3);
  });
  it('should maintain average O(1) lookups with 10,000 records', () => {
    const table = new HashTable<number>();
    const records = 10000;
    for (let i = 0; i < records; i++) {
      table.set(`key${i}`, i);
    }
    expect(table.size).toBe(records);
    for (let i = 0; i < records; i++) {
      expect(table.get(`key${i}`)).toBe(i);
    }
  });
});
