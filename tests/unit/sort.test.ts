import { describe, expect, it } from 'vitest';
import { bubbleSort, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';

const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [
      { name: 'Ana', age: 30 },
      { name: 'Luis', age: 21 },
    ];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual([
      'Luis',
      'Ana',
    ]);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    const input = [5, 3, 8, 1, 9, 2];
    expect(mergeSort(input, byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
    expect(input).toEqual([5, 3, 8, 1, 9, 2]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const items = [
      { id: 'a', key: 2 },
      { id: 'b', key: 1 },
      { id: 'c', key: 2 },
      { id: 'd', key: 1 },
    ];
    const sorted = mergeSort(items, (x, y) => x.key - y.key);
    expect(sorted.map((x) => x.id)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    const randoms = Array.from({ length: 10_000 }, () =>
      Math.floor(Math.random() * 1_000_000),
    );
    const expected = [...randoms].sort(byNumber);
    expect(mergeSort(randoms, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    const input = [5, 3, 8, 1, 9, 2];
    expect(quickSort(input, byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
    expect(input).toEqual([5, 3, 8, 1, 9, 2]);
  });

  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    const ordered = Array.from({ length: 10_000 }, (_, i) => i);
    const start = performance.now();
    const sorted = quickSort(ordered, byNumber);
    const elapsedMs = performance.now() - start;

    expect(sorted).toEqual(ordered);
    expect(elapsedMs).toBeLessThan(1000);
  });
});

import { binarySearch } from '../../src/shared/algorithms/search.ts';

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    const sorted = [10, 20, 30, 40, 50, 60];
    expect(binarySearch(sorted, 10, byNumber)).toBe(0);
    expect(binarySearch(sorted, 40, byNumber)).toBe(3);
    expect(binarySearch(sorted, 60, byNumber)).toBe(5);
  });

  it('devuelve -1 si el elemento no está', () => {
    const sorted = [10, 20, 30, 40, 50];
    expect(binarySearch([], 10, byNumber)).toBe(-1);
    expect(binarySearch(sorted, 25, byNumber)).toBe(-1);
    expect(binarySearch(sorted, 99, byNumber)).toBe(-1);
  });
});