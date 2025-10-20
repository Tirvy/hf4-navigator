/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import { MapData } from '../pathfinding/map-data';
import type { MapDataJSON } from '../pathfinding/map-data';
import type { DijkstraResult } from '../pathfinding/dijkstra';
import { dijkstra } from '../pathfinding/dijkstra';

let mapData: MapData | null = null;

const globalOptions = {
  avoidHazards: false,
  avoidRadBelts: false,
  venusFlybyAvailable: true,
};

export type PathNode = {
  node: string;
  dir: null;
  bonus: number;
}
export type PathData = DijkstraResult<PathNode, number, string>;

if ('data' in localStorage) {
  loadData(JSON.parse(localStorage.data))
} else if (location.protocol !== 'file:') {
  // if (isHF3) {
  //   import('../assets/data.json').then(({default: data}) => loadData(data))
  // } else {
  import('@/assets/data-hf4.json').then(({ default: data }) => loadData(data as unknown as MapDataJSON))
  // }
}

function loadData(json: MapDataJSON) {
  mapData = MapData.fromJSON(json)
  setTimeout(draw, 0);
}

export function nearestPoint(testX: number, testY: number, filter: (pId: number | string) => boolean) {
  let closest = null
  let dist = Infinity
  if (!mapData?.points) {
    return;
  }
  const dataSrc = mapData.points;
  for (const pId in mapData.points) {
    if (filter && !filter(pId)) continue;
    const coordsSrc = dataSrc[pId];
    if (coordsSrc) {
      const { x, y } = coordsSrc;
      const dx = +x - testX
      const dy = +y - testY
      const testDist = Math.sqrt(dx * dx + dy * dy)
      if (testDist < dist) {
        closest = pId
        dist = testDist
      }
    }
  }
  if (dist < 0.02)
    return closest
}

export function getMapData() {
  return mapData;
}

function draw() {
  if (!mapData) return
}

export function canPath(closestId: string, pathOrigin: string) {
  return closestId && pathOrigin && closestId !== pathOrigin
}

export function drawPath({ distance, previous }: PathData, fromId: string, toId: string) {
  const source = { node: fromId, dir: null, bonus: 0 }

  const PathNode = { node: toId, dir: null, bonus: 0 }
  const PathNodeId = pathId(PathNode)

  if (PathNodeId in distance) {
    const path = [PathNode]
    let cur = PathNode
    while (pathId(cur) !== pathId(source)) {
      const n = previous[pathId(cur)]
      if (!n) throw new Error('programming error, no way to get here');
      path.unshift(n)
      cur = n
    }

    return path
  }
  return null;
}

function pathId(p: PathNode) {
  return p.dir != null || p.bonus ? `${p.node}@${p.dir}@${p.bonus}` : p.node
}


export function findPath(fromId: string): PathData {
  // NB for pathfinding along Hohmanns each
  // hohmann is kind of like two nodes, one for
  // each direction. Moving into either node is
  // free, but switching from one to the other
  // costs 2 burns (or a pivot/turn).
  //  .
  //   `-.         ,-'
  //      `-O.  ,-'
  //      2 | `-.
  //       ,O'   `-.
  //    ,-'         `-
  // .-'
  // point: {node: string; dir: string?, id: string}
  console.time('calculating paths')

  const source = {node: fromId, dir: null, bonus: 0}
  const pathData = dijkstra(getNeighbors, burnsTurnsHazardsSegments, tuple4s, pathId, source, allowed)

  console.timeEnd('calculating paths')

  return pathData
}

function getNeighbors(p: PathNode): PathNode[] {
  if (!mapData) return []
  const {node, dir, bonus} = p
  const ns: PathNode[] = []
  const { edgeLabels, points } = mapData
  if (edgeLabels[node]) {
    Object.keys(edgeLabels[node]).forEach(otherNode => {
      if (edgeLabels[node][otherNode] !== dir) {
        const directionChangeCost = edgeLabels[node][otherNode] === '0' ? 0 : 2
        const bonusAfterDirectionChangeBurn = Math.max(bonus - directionChangeCost, 0)
        ns.push({node, dir: edgeLabels[node][otherNode], bonus: bonusAfterDirectionChangeBurn})
      }
    })
  }
  if (bonus > 0 || dir != null) {
    ns.push({node, dir: null, bonus: 0})
  }
  mapData.neighborsOf(node).forEach(other => {
    if (edgeLabels[other] && edgeLabels[other][node] === '0') {
      return
    }
    if (!(node in edgeLabels) || !(other in edgeLabels[node]) || edgeLabels[node][other] === dir) {
      const dirVal = edgeLabels[other] && edgeLabels[other][node] ? edgeLabels[other][node] : null
      const entryCost = points[other].type === 'burn' ? 1 : 0
      const flybyBoost = points[other].type === 'flyby' || (points[other].type === 'venus' && globalOptions.venusFlybyAvailable) ? points[other].flybyBoost ?? 0 : 0
      const bonusAfterEntry = Math.max(bonus - entryCost + flybyBoost, 0)
      ns.push({node: other, dir: dirVal, bonus: bonusAfterEntry})
    }
  })
  return ns
}


function burnsTurnsHazardsSegments(u, v) {
  const burns = burnWeight(u, v)
  const turns = turnWeight(u, v) // Assuming infinite thrust and no waiting...
  const hazards = hazardWeight(u, v)
  return [burns, turns, hazards, 1]
}

const tuple4s = {
  zero: [0, 0, 0, 0],
  add: (a, b) => a.map((x, i) => x + b[i]),
  lessThan: ([a,b,c,d], [x,y,z,w]) => {
    if (a < x) {
      return true
    }
    if (a === x) {
      if (b < y) {
        return true;
      }
      if (b === y) {
        return c < z || (c === z) && (d < w)
      }
    }
    return false;
  }
}

function allowed(u, v, id, previous) {
  const {node: uId} = u
  const {node: vId} = v
  if (uId === vId) return true
  if ((id(u) in previous) && mapData.points[u.node].type === 'site') {
    // Once you enter a site, your turn ends.
    return false
  }
  // Check global options
  if (globalOptions.avoidHazards) {
    if (mapData.points[vId].hazard) {
      return false;
    }
  }
  if (globalOptions.avoidRadBelts) {
    if (mapData.points[vId].type === 'radhaz') {
      return false
    }
  }
  // Find the last node we were in.
  let n = u
  let p
  while (p = previous[id(n)]) {
    if (p.node !== uId) break
    n = p
  }
  // If the last node we entered is the same as where we just came from, this
  // transition is forbidden. (H4e. No U-Turns)
  return !p || p.node !== vId
}