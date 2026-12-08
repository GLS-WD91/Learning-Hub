import { createSeed } from '../src/data/seed'
import { layoutGraph, overlaps } from '../src/lib/layout'
import { nextUp, overlapOfDay, subjectStats } from '../src/lib/selectors'

const data = createSeed()
const boxes = layoutGraph(data.nodes, data.edges, new Set())
const hits = overlaps([...boxes.values()], 8)

if (boxes.size !== data.nodes.length) {
  console.error(`layout missing nodes: ${boxes.size} of ${data.nodes.length}`)
  process.exit(1)
}

if (hits.length) {
  console.error(`${hits.length} overlapping pairs`)
  for (const [a, b] of hits.slice(0, 20)) {
    console.error(`  ${a.id} @ (${a.x.toFixed(1)}, ${a.y.toFixed(1)})  ↔  ${b.id} @ (${b.x.toFixed(1)}, ${b.y.toFixed(1)})`)
  }
  process.exit(1)
}

const hubs = [...boxes.values()].filter((box) => data.nodes.find((n) => n.id === box.id)?.kind === 'hub')
const me = boxes.get('me')!
for (const hub of hubs) {
  const dx = Math.abs(hub.x - me.x)
  const dy = Math.abs(hub.y - me.y)
  if (dx < (hub.w + me.w) / 2 + 8 && dy < (hub.h + me.h) / 2 + 8) {
    console.error('hub overlaps me', hub.id)
    process.exit(1)
  }
}

const next = nextUp(data.nodes, data.edges, 4)
if (next.length < 4) {
  console.error('expected 4 next-up items', next.length)
  process.exit(1)
}
const day = overlapOfDay(data.edges, new Date('2026-12-08T15:00:00'))
if (!day?.note) {
  console.error('missing overlap of the day')
  process.exit(1)
}

const stats = subjectStats(data.nodes)
const trading = stats.find((s) => s.id === 'trading')
if (!trading || trading.known < 3) {
  console.error('trading seed statuses look wrong', trading)
  process.exit(1)
}

console.log(`ok · ${boxes.size} nodes · 0 overlaps`)
console.log('next up:', next.map((item) => `${item.node.short} (${item.score})`).join(', '))
console.log('overlap:', day.from, '↔', day.to)
console.log(
  'hub span x',
  Math.min(...hubs.map((h) => h.x - h.w / 2)).toFixed(0),
  Math.max(...hubs.map((h) => h.x + h.w / 2)).toFixed(0),
  'y',
  Math.min(...hubs.map((h) => h.y - h.h / 2)).toFixed(0),
  Math.max(...hubs.map((h) => h.y + h.h / 2)).toFixed(0),
)
