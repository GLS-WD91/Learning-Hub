import type { Edge, TopicNode } from '../types'

export const NODE_SIZE = {
  me: { w: 108, h: 108 },
  hub: { w: 112, h: 54 },
  topic: { w: 124, h: 42 },
} as const

const GAP = 12

export interface Box {
  id: string
  x: number
  y: number
  w: number
  h: number
}

interface Anchor {
  x: number
  y: number
  flow: 'up' | 'down' | 'left' | 'right'
}

/**
 * Portrait composition. Me sits in the middle. Hubs stay inside a phone
 * viewport at scale 1. Topics walk outward from their hub.
 */
const HUB_ANCHORS: Record<string, Anchor> = {
  math: { x: 0, y: -272, flow: 'up' },
  physics: { x: -122, y: -180, flow: 'left' },
  engineering: { x: 122, y: -180, flow: 'right' },
  mill: { x: -128, y: -68, flow: 'left' },
  trading: { x: 128, y: -68, flow: 'right' },
  options: { x: -128, y: 84, flow: 'left' },
  finance: { x: 128, y: 84, flow: 'right' },
  ham: { x: -122, y: 172, flow: 'left' },
  field: { x: 122, y: 172, flow: 'right' },
  homeschool: { x: 0, y: 260, flow: 'down' },
}

function edgeSupport(w: number, h: number, dx: number, dy: number): number {
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  const tx = ax < 1e-6 ? Infinity : w / 2 / ax
  const ty = ay < 1e-6 ? Infinity : h / 2 / ay
  return Math.min(tx, ty)
}

function boxesOverlap(a: Box, b: Box, gap = 8): boolean {
  return (
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap &&
    Math.abs(a.y - b.y) < (a.h + b.h) / 2 + gap
  )
}

export function layoutGraph(
  nodes: TopicNode[],
  edges: Edge[],
  collapsed: Set<string>,
): Map<string, Box> {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const boxes = new Map<string, Box>()

  const me = nodes.find((n) => n.kind === 'me')
  if (!me) return boxes
  boxes.set(me.id, { id: me.id, x: 0, y: 0, ...NODE_SIZE.me })

  const children = new Map<string, TopicNode[]>()
  for (const edge of edges) {
    if (edge.type !== 'hierarchy') continue
    const child = byId.get(edge.to)
    if (!child) continue
    const list = children.get(edge.from) ?? []
    list.push(child)
    children.set(edge.from, list)
  }
  for (const list of children.values()) {
    list.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
  }

  const hubs = nodes
    .filter((n) => n.kind === 'hub')
    .sort((a, b) => a.order - b.order)

  for (const hub of hubs) {
    const anchor = HUB_ANCHORS[hub.id] ?? { x: 0, y: 220, flow: 'down' as const }
    boxes.set(hub.id, { id: hub.id, x: anchor.x, y: anchor.y, ...NODE_SIZE.hub })
    if (collapsed.has(hub.id)) continue

    const topics = children.get(hub.id) ?? []
    if (!topics.length) continue
    const horizontal = anchor.flow === 'left' || anchor.flow === 'right'
    const sign = anchor.flow === 'left' || anchor.flow === 'up' ? -1 : 1
    const topicSize = NODE_SIZE.topic
    const along = horizontal ? topicSize.w : topicSize.h
    const lead =
      (horizontal ? NODE_SIZE.hub.w / 2 : NODE_SIZE.hub.h / 2) +
      along / 2 +
      (horizontal ? 22 : 150)
    const step = along + GAP + 4
    topics.forEach((topic, index) => {
      const delta = sign * (lead + index * step)
      const x = anchor.x + (horizontal ? delta : 0)
      const y = anchor.y + (horizontal ? 0 : delta)
      boxes.set(topic.id, { id: topic.id, x, y, ...topicSize })
    })
  }

  return boxes
}

export function overlaps(boxes: Iterable<Box>, gap = 6): [Box, Box][] {
  const list = [...boxes]
  const hits: [Box, Box][] = []
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (boxesOverlap(list[i], list[j], gap)) hits.push([list[i], list[j]])
    }
  }
  return hits
}

export function boundsOf(boxes: Iterable<Box>): {
  minX: number
  minY: number
  maxX: number
  maxY: number
  cx: number
  cy: number
  w: number
  h: number
} {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const box of boxes) {
    minX = Math.min(minX, box.x - box.w / 2)
    minY = Math.min(minY, box.y - box.h / 2)
    maxX = Math.max(maxX, box.x + box.w / 2)
    maxY = Math.max(maxY, box.y + box.h / 2)
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, cx: 0, cy: 0, w: 0, h: 0 }
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    w: maxX - minX,
    h: maxY - minY,
  }
}

export function boundaryPoint(from: Box, to: Box): { x: number; y: number } {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const dist = edgeSupport(from.w, from.h, ux, uy)
  return { x: from.x + ux * (dist + 3), y: from.y + uy * (dist + 3) }
}
