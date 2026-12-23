// Historia H3.1 · Lista doblemente enlazada. Escríbela a mano (sin IA que la genere).
// Cada nodo conoce a su anterior y a su siguiente. Úsala para el historial o la
// secuencia de tu producto (ej.: cola de reproducción, historial de un paciente).
//
// Pista: guarda referencias a `head` (primero) y `tail` (último) y un contador.
// Completa los métodos y activa las pruebas en tests/unit/structures.test.ts.

export class DoublyLinkedList<T> {
  private head: ListNode<T> | null = null;
  private tail: ListNode<T> | null = null;
  private count: number = 0;
  getSize(): number {
    return this.count;
  }
  get size(): number { return this.count; }

  append(_value: T): void {
    const newNode = new ListNode<T>(_value, this.tail, null);
    if (this.tail) {
      this.tail.next = newNode;
    } else {
      this.head = newNode;
    }
    this.tail = newNode;
    this.count++;
  }

  prepend(_value: T): void {
    const newNode = new ListNode<T>(_value, null, this.head);
    if (this.head) {
      this.head.prev = newNode;
    } else {
      this.tail = newNode;
    }
    this.head = newNode;
    this.count++;
  }

  removeHead(): T | null {
    if (!this.head) return null;
    const value = this.head.value;
    this.head = this.head.next;
    if (this.head) {
      this.head.prev = null;
    } else {
      this.tail = null;
    }
    this.count--;
    return value;
  }

  removeTail(): T | null {
    if (!this.tail) return null;
    const value = this.tail.value;
    this.tail = this.tail.prev;
    if (this.tail) {
      this.tail.next = null;
    } else {
      this.head = null;
    }
    this.count--;
    return value;
  }

  removeByPredicate(predicate: (value: T) => boolean): T | null {
    let current = this.head;
    while (current) {
      if (predicate(current.value)) {
        if (current.prev) {
          current.prev.next = current.next;
        } else {
          this.head = current.next;
        }
        if (current.next) {
          current.next.prev = current.prev;
        } else {
          this.tail = current.prev;
        }
        this.count--;
        return current.value;
      }
      current = current.next;
    }
    return null;
  }

  removeAt(index: number): T | null {
    if (index < 0 || index >= this.count) return null;
    let current = this.head;
    for (let i = 0; i < index; i++) {
      if (!current) return null;
      current = current.next;
    }
    if (!current) return null;

    if (current.prev) {
      current.prev.next = current.next;
    } else {
      this.head = current.next;
    }
    if (current.next) {
      current.next.prev = current.prev;
    } else {
      this.tail = current.prev;
    }
    this.count--;
    return current.value;
  }

  toArray(): T[] {
    let current: ListNode<T> | null = this.head;
    const result: T[] = [];
    while (current) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
class ListNode<T> {
  value: T;
  next: ListNode<T> | null;
  prev: ListNode<T> | null;

  constructor(value: T, prev: ListNode<T> | null = null, next: ListNode<T> | null = null) {
    this.value = value;
    this.prev = prev;
    this.next = next;
  }
}
