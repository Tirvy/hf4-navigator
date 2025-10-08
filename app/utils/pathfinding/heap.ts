// heap.ts
// Copyright 2006 The Closure Library Authors. All Rights Reserved.
// Modified 2019 by Jeremy Apthorp.
// Modified 2024 for TypeScript conversion.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * Datastructure: Heap.
 * Smaller keys rise to the top.
 * Operations:
 * - insert         O(logn)
 * - remove         O(logn)
 * - peek           O(1)
 * - contains       O(n)
 */

export class Node<K, V> {
  constructor(private key_: K, private value_: V) {}
  getKey(): K { return this.key_; }
  getValue(): V { return this.value_; }
  clone(): Node<K, V> { return new Node(this.key_, this.value_); }
}

export class Heap<K, V> {
  private nodes_: Node<K, V>[] = [];
  private lessThan_: (a: K, b: K) => boolean;

  constructor(opt_heap?: Heap<K, V> | Record<string, V>, opt_lessThan?: (a: K, b: K) => boolean) {
    this.lessThan_ = opt_lessThan || ((a, b) => a < b);
    if (opt_heap) {
      this.insertAll(opt_heap);
    }
  }

  insert(key: K, value: V): void {
    const node = new Node(key, value);
    this.nodes_.push(node);
    this.moveUp_(this.nodes_.length - 1);
  }

  insertAll(heap: Heap<K, V> | Record<string, V>): void {
    let keys: K[], values: V[];
    if (heap instanceof Heap) {
      keys = heap.getKeys();
      values = heap.getValues();
      if (this.getCount() <= 0) {
        for (let i = 0; i < keys.length; i++) {
          this.nodes_.push(new Node(keys[i] as K, values[i] as V));
        }
        return;
      }
    } else {
      keys = Object.keys(heap) as K[];
      values = Object.values(heap);
    }
    for (let i = 0; i < keys.length; i++) {
      this.insert(keys[i] as K, values[i] as V);
    }
  }

  remove(): V | undefined {
    const count = this.nodes_.length;
    if (count <= 0) return undefined;
    const rootNode = this.nodes_[0];
    if (count === 1) {
      this.nodes_.length = 0;
    } else {
      this.nodes_[0] = this.nodes_.pop()!;
      this.moveDown_(0);
    }
    return rootNode?.getValue();
  }

  peek(): V | undefined {
    return this.nodes_.length === 0 ? undefined : this.nodes_[0]?.getValue();
  }

  peekKey(): K | undefined {
    return this.nodes_[0]?.getKey();
  }

  private moveDown_(index: number): void {
    const count = this.nodes_.length;
    const node = this.nodes_[index];
    while (index < (count >> 1)) {
      const leftChildIndex = this.getLeftChildIndex_(index);
      const rightChildIndex = this.getRightChildIndex_(index);
      let smallerChildIndex = leftChildIndex;
      if (!this.nodes_[rightChildIndex] || !this.nodes_[leftChildIndex] || !node || !this.nodes_[smallerChildIndex]) return;
      if (
        rightChildIndex < count &&
        this.lessThan_(this.nodes_[rightChildIndex].getKey(), this.nodes_[leftChildIndex].getKey())
      ) {
        smallerChildIndex = rightChildIndex;
      }
      if (this.lessThan_(node.getKey(), this.nodes_[smallerChildIndex].getKey())) {
        break;
      }
      this.nodes_[index] = this.nodes_[smallerChildIndex];
      index = smallerChildIndex;
    }
    this.nodes_[index] = node;
  }

  private moveUp_(index: number): void {
    const node = this.nodes_[index];
    while (index > 0) {
      const parentIndex = this.getParentIndex_(index);
      if (this.lessThan_(node.getKey(), this.nodes_[parentIndex].getKey())) {
        this.nodes_[index] = this.nodes_[parentIndex];
        index = parentIndex;
      } else {
        break;
      }
    }
    this.nodes_[index] = node;
  }

  private getLeftChildIndex_(index: number): number {
    return index * 2 + 1;
  }

  private getRightChildIndex_(index: number): number {
    return index * 2 + 2;
  }

  private getParentIndex_(index: number): number {
    return (index - 1) >> 1;
  }

  getValues(): V[] {
    return this.nodes_.map(node => node.getValue());
  }

  getKeys(): K[] {
    return this.nodes_.map(node => node.getKey());
  }

  containsValue(val: V): boolean {
    return this.nodes_.some(node => node.getValue() === val);
  }

  containsKey(key: K): boolean {
    return this.nodes_.some(node => node.getKey() === key);
  }

  clone(): Heap<K, V> {
    return new Heap(this);
  }

  getCount(): number {
    return this.nodes_.length;
  }

  isEmpty(): boolean {
    return this.nodes_.length === 0;
  }

  clear(): void {
    this.nodes_.length = 0;
  }
}

// dijkstra.ts
// Copyright 2024. TypeScript conversion.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.

/**
 * Dijkstra's algorithm for shortest path finding.
 * @param graph Adjacency list: { [node: string]: { [neighbor: string]: number } }
 * @param start Start node key
 * @param end End node key
 * @returns { path: string[], cost: number }
 */

export function dijkstra(
  graph: Record<string, Record<string, number>>,
  start: string,
  end: string
): { path: string[]; cost: number } {
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const visited: Set<string> = new Set();

  Object.keys(graph).forEach(node => {
    distances[node] = node === start ? 0 : Infinity;
    previous[node] = null;
  });

  const heap = new Heap<number, string>(undefined, (a, b) => a < b);
  heap.insert(0, start);

  while (!heap.isEmpty()) {
    const currentNode = heap.remove();
    if (!currentNode || visited.has(currentNode)) continue;
    visited.add(currentNode);

    if (currentNode === end) break;

    const neighbors = graph[currentNode];
    for (const neighbor in neighbors) {
      if (visited.has(neighbor)) continue;
      const alt = distances[currentNode] + neighbors[neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = currentNode;
        heap.insert(alt, neighbor);
      }
    }
  }

  // Reconstruct path
  const path: string[] = [];
  let curr: string | null = end;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr] as string | null;
  }

  return {
    path: distances[end] === Infinity ? [] : path,
    cost: distances[end] as number
  };
}