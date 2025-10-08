import { Heap } from './heap'

type Ops<K> = {
  zero: K
  add: (a: K, b: K) => K
  lessThan: (a: K, b: K) => boolean
}

type HeapNode<V, K> = { getValue(): V; key_: K }
type HeapLike<V, K> = {
  insert: (key: K, value: V) => void
  remove: () => V | undefined
  isEmpty: () => boolean
  nodes_: HeapNode<V, K>[]
  moveUp_: (index: number) => void
}

export type DijkstraResult<T, K, ID extends string | number> = {
  distance: Record<ID, K>
  previous: Partial<Record<ID, T>>
}

/**
 * Dijkstra's shortest path algorithm, converted to TypeScript.
 *
 * T: node type
 * K: weight / distance numeric-like type
 * ID: identifier type for nodes (string | number)
 */
export function dijkstra<T, K, ID extends string | number>(
  getNeighbors: (u: T) => T[],
  weight: (u: T, v: T) => K,
  { zero, add, lessThan }: Ops<K>,
  id: (u: T) => ID,
  source: T,
  allowed: (u: T, v: T, idFn: (x: T) => ID, previous: Partial<Record<ID, T>>) => boolean
): DijkstraResult<T, K, ID> {
  const distance: Partial<Record<ID, K>> = {}
  const previous: Partial<Record<ID, T>> = {}

  distance[id(source)] = zero

  // Heap may not be typed; coerce to a local minimal interface so we can use it safely.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const q = (new (Heap as any)(null, lessThan) as HeapLike<T, K>)
  q.insert(zero, source)

  const inQ = new Set<ID>([id(source)])

  while (!q.isEmpty()) {
    const u = q.remove()
    if (u === undefined) continue
    const idu = id(u)
    inQ.delete(idu)

    const neighbors = getNeighbors(u)
    for (const v of neighbors) {
      if (!allowed(u, v, id, previous)) continue
      const idv = id(v)
      const dv = distance[idv]
      const wuv = weight(u, v)

      // distance[idu] must exist here because we only remove nodes that were inserted
      const du = distance[idu]!
      const alt = add(du, wuv)

      if (dv === undefined || lessThan(alt, dv)) {
        distance[idv] = alt
        previous[idv] = u

        if (inQ.has(idv)) {
          // already in the queue, adjust its priority
          const index = q.nodes_.findIndex(n => id(n.getValue()) === idv)
          if (index < 0 || !q.nodes_[index]) throw new Error('programming error, inQ did not match q')
          q.nodes_[index].key_ = alt
          q.moveUp_(index)
        } else {
          q.insert(alt, v)
          inQ.add(idv)
        }
      }
    }
  }

  // ensure returned distance has concrete Record type
  return { distance: distance as Record<ID, K>, previous }
}