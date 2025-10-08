/* eslint-disable @typescript-eslint/no-dynamic-delete */
export type Point = { x: string, y: string, type?: string };

export interface EdgeLabels {
  [a: string]: {
    [b: string]: string;
  };
}

export interface MapDataJSON {
  points: { [id: string]: Point };
  edges: string[];
  edgeLabels: EdgeLabels;
}

export class MapData {
  private _points: { [id: string]: Point };
  private _edgeSet: Set<string>;
  private _neighbors: Map<string, Set<string>>;
  private _edgeLabels: EdgeLabels;

  constructor() {
    this._points = {};
    this._edgeSet = new Set();
    this._neighbors = new Map();
    this._edgeLabels = {};
  }

  get points(): { [id: string]: Point } { return this._points; }
  get edges(): Set<string> { return this._edgeSet; }
  get neighbors(): Map<string, Set<string>> { return this._neighbors; }
  get edgeLabels(): EdgeLabels { return this._edgeLabels; }

  neighborsOf(nodeId: string): string[] {
    return Array.from(this._neighbors.get(nodeId) || []);
  }

  addPoint(id: string, point: Point): void {
    this._points[id] = point;
  }

  deletePoint(id: string): void {
    delete this._points[id];
    this.neighborsOf(id).forEach(n => this.deleteEdge(id, n));
  }

  addEdge(a: string, b: string): void {
    const [low, high] = a < b ? [a, b] : [b, a];
    this._edgeSet.add(`${low}:${high}`);
    if (!this._neighbors.has(a)) this._neighbors.set(a, new Set());
    if (!this._neighbors.has(b)) this._neighbors.set(b, new Set());
    this._neighbors.get(a)!.add(b);
    this._neighbors.get(b)!.add(a);
  }

  hasEdge(a: string, b: string): boolean {
    const [low, high] = a < b ? [a, b] : [b, a];
    return this._edgeSet.has(`${low}:${high}`);
  }

  deleteEdge(a: string, b: string): void {
    const [low, high] = a < b ? [a, b] : [b, a];
    this._edgeSet.delete(`${low}:${high}`);
    if (!this._neighbors.has(a)) this._neighbors.set(a, new Set());
    if (!this._neighbors.has(b)) this._neighbors.set(b, new Set());
    this._neighbors.get(a)!.delete(b);
    this._neighbors.get(b)!.delete(a);

    if (a in this._edgeLabels && this._edgeLabels[a]) {
      delete this._edgeLabels[a][b];
    }
    if (b in this._edgeLabels && this._edgeLabels[b]) {
      delete this._edgeLabels[b][a];
    }
  }

  setEdgeLabel(a: string, b: string, label: string): void {
    if (!(a in this._points) || !(b in this._points) || !(this.hasEdge(a, b)))
      throw new Error(`Invalid edge label from '${a}' to '${b}'`);
    if (!(a in this._edgeLabels)) {
      this._edgeLabels[a] = {};
    }
    if (this._edgeLabels[a]) {
      this._edgeLabels[a][b] = label;
    }
  }

  static fromJSON(json: MapDataJSON): MapData {
    const mapData = new MapData();
    for (const p in json.points) {
      mapData.addPoint(p, json.points[p] as Point);
    }
    for (const e of json.edges) {
      const [a, b] = e.split(":") as [string, string];
      if (!((a in json.points) && (b in json.points))) {
        console.warn(`dropping dead edge: ${e}`);
      } else {
        mapData.addEdge(a, b);
      }
    }
    for (const l in json.edgeLabels) {
      for (const l2 in json.edgeLabels[l]) {
        try {
          mapData.setEdgeLabel(l, l2, json.edgeLabels[l][l2] as string);
        } catch (e) {
          console.warn("Bad edge label:", e);
        }
      }
    }
    return mapData;
  }

  toJSON(): MapDataJSON {
    return {
      points: this._points,
      edges: Array.from(this._edgeSet.values()),
      edgeLabels: this._edgeLabels,
    };
  }
}
