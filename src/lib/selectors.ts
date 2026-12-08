import type { AppData, Edge, Status, SubjectId, TopicNode } from '../types'
import { SUBJECTS } from '../data/subjects'
import { dayOfYear, localISODate, startOfWeek, addDays } from './dates'

export function nodeMap(nodes: TopicNode[]): Map<string, TopicNode> {
  return new Map(nodes.map((node) => [node.id, node]))
}

export function topicsOf(nodes: TopicNode[], subjectId?: SubjectId): TopicNode[] {
  return nodes
    .filter((node) => node.kind === 'topic' && (!subjectId || node.subjectId === subjectId))
    .sort((a, b) => a.order - b.order)
}

export function childrenOf(edges: Edge[], id: string): string[] {
  return edges.filter((edge) => edge.type === 'hierarchy' && edge.from === id).map((edge) => edge.to)
}

export function parentOf(edges: Edge[], id: string): string | null {
  return edges.find((edge) => edge.type === 'hierarchy' && edge.to === id)?.from ?? null
}

export function prereqsOf(edges: Edge[], id: string): string[] {
  return edges.filter((edge) => edge.type === 'prerequisite' && edge.to === id).map((edge) => edge.from)
}

export function dependentsOf(edges: Edge[], id: string): string[] {
  return edges.filter((edge) => edge.type === 'prerequisite' && edge.from === id).map((edge) => edge.to)
}

export function overlapsOf(edges: Edge[], id: string): Edge[] {
  return edges.filter((edge) => edge.type === 'overlap' && (edge.from === id || edge.to === id))
}

export function otherEnd(edge: Edge, id: string): string {
  return edge.from === id ? edge.to : edge.from
}

export interface SubjectStat {
  id: SubjectId
  total: number
  known: number
  learning: number
  next: number
  /** Known plus partial credit for topics in motion. */
  ring: number
}

export function subjectStats(nodes: TopicNode[]): SubjectStat[] {
  return SUBJECTS.map((subject) => {
    const topics = topicsOf(nodes, subject.id)
    const known = topics.filter((topic) => topic.status === 'known').length
    const learning = topics.filter((topic) => topic.status === 'learning').length
    const next = topics.filter((topic) => topic.status === 'next').length
    const total = topics.length || 1
    return {
      id: subject.id,
      total: topics.length,
      known,
      learning,
      next,
      ring: (known + learning * 0.45) / total,
    }
  })
}

export function isReady(node: TopicNode, edges: Edge[], byId: Map<string, TopicNode>): boolean {
  return prereqsOf(edges, node.id).every((id) => {
    const prereq = byId.get(id)
    return prereq?.status === 'known' || prereq?.status === 'learning'
  })
}

export interface NextItem {
  node: TopicNode
  score: number
  reason: string
}

export function nextUp(nodes: TopicNode[], edges: Edge[], limit = 4): NextItem[] {
  const byId = nodeMap(nodes)
  const items: NextItem[] = []
  for (const node of nodes) {
    if (node.kind !== 'topic' || node.status !== 'next') continue
    if (!isReady(node, edges, byId)) continue
    const overlaps = overlapsOf(edges, node.id)
    const livePartner = overlaps.some((edge) => {
      const other = byId.get(otherEnd(edge, node.id))
      return other?.status === 'known' || other?.status === 'learning'
    })
    const score = 2 + overlaps.length * 5 + (livePartner ? 3 : 0) + (prereqsOf(edges, node.id).length ? 1 : 0)
    items.push({ node, score, reason: reasonFor(node, edges, byId) })
  }
  items.sort((a, b) => b.score - a.score || a.node.label.localeCompare(b.node.label))
  return items.slice(0, limit)
}

function reasonFor(node: TopicNode, edges: Edge[], byId: Map<string, TopicNode>): string {
  const overlap = overlapsOf(edges, node.id)[0]
  if (overlap) {
    const other = byId.get(otherEnd(overlap, node.id))
    if (other) return `Connects with ${other.short}. ${overlap.note ?? ''}`.trim()
  }
  const reqs = prereqsOf(edges, node.id)
    .map((id) => byId.get(id)?.short)
    .filter(Boolean)
  if (reqs.length) return `Ready. ${reqs.join(' and ')} already in motion.`
  return 'Clear path. Nothing is waiting in front of it.'
}

export function overlapOfDay(edges: Edge[], date = new Date()): Edge | null {
  const overlaps = edges.filter((edge) => edge.type === 'overlap')
  if (!overlaps.length) return null
  return overlaps[dayOfYear(date) % overlaps.length]
}

export function neighborhood(id: string, edges: Edge[]): Set<string> {
  const set = new Set<string>([id])
  const parent = parentOf(edges, id)
  if (parent) set.add(parent)
  for (const child of childrenOf(edges, id)) set.add(child)
  for (const req of prereqsOf(edges, id)) set.add(req)
  for (const dep of dependentsOf(edges, id)) set.add(dep)
  for (const edge of overlapsOf(edges, id)) set.add(otherEnd(edge, id))
  return set
}

export function streakCount(logs: { date: string }[], today = localISODate()): number {
  const days = new Set(logs.map((log) => log.date))
  let cursor = days.has(today) ? today : addDays(today, -1)
  if (!days.has(cursor)) return 0
  let count = 0
  while (days.has(cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function loggedToday(logs: { date: string }[], today = localISODate()): boolean {
  return logs.some((log) => log.date === today)
}

export interface WeekBar {
  start: string
  count: number
}

export function knownPerWeek(events: { at: string; to: Status }[], today = new Date()): WeekBar[] {
  const end = startOfWeek(localISODate(today))
  const weeks: WeekBar[] = []
  for (let i = 7; i >= 0; i--) {
    weeks.push({ start: addDays(end, -7 * i), count: 0 })
  }
  const index = new Map(weeks.map((week, i) => [week.start, i]))
  for (const event of events) {
    if (event.to !== 'known') continue
    const key = startOfWeek(event.at.slice(0, 10))
    const slot = index.get(key)
    if (slot !== undefined) weeks[slot].count += 1
  }
  return weeks
}

export function minutesBySubject(logs: { subjectId: SubjectId | null; minutes: number }[]): { id: SubjectId; minutes: number }[] {
  const totals = new Map<SubjectId, number>()
  for (const subject of SUBJECTS) totals.set(subject.id, 0)
  for (const log of logs) {
    if (!log.subjectId) continue
    totals.set(log.subjectId, (totals.get(log.subjectId) ?? 0) + log.minutes)
  }
  return SUBJECTS.map((subject) => ({ id: subject.id, minutes: totals.get(subject.id) ?? 0 })).filter(
    (row) => row.minutes > 0,
  )
}

export function matchesQuery(node: TopicNode, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    node.label.toLowerCase().includes(q) ||
    node.short.toLowerCase().includes(q) ||
    node.notes.toLowerCase().includes(q)
  )
}

export function visibleNodes(data: AppData): TopicNode[] {
  const hidden = new Set<string>()
  for (const id of data.collapsed) {
    for (const child of childrenOf(data.edges, id)) hidden.add(child)
  }
  return data.nodes.filter((node) => !hidden.has(node.id))
}
