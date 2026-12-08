import { useEffect, useMemo, useRef, useState } from 'react'
import { SUBJECTS, subjectColor } from '../data/subjects'
import { tap } from '../lib/haptics'
import { boundaryPoint, boundsOf, layoutGraph, type Box } from '../lib/layout'
import { childrenOf, matchesQuery, neighborhood, nodeMap } from '../lib/selectors'
import { useStore } from '../state/store'
import type { Edge, Status, SubjectId, TopicNode } from '../types'
import { Icon } from './Icon'

interface Camera {
  x: number
  y: number
  scale: number
}

const MIN_SCALE = 0.34
const MAX_SCALE = 2.3

export function MindMap() {
  const store = useStore()
  const {
    data,
    openNode,
    activeId,
    focusId,
    setFocus,
    query,
    setQuery,
    statusFilter,
    subjectFilter,
    toggleStatus,
    toggleSubject,
    clearFilters,
    showOverlaps,
    setShowOverlaps,
    link,
    completeLink,
  } = store
  const theme = data.settings.theme
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const cam = useRef<Camera>({ x: 0, y: 0, scale: 1 })
  const homeCam = useRef<Camera>({ x: 0, y: 0, scale: 1 })
  const anim = useRef(0)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<
    | {
        mode: 'pan' | 'pinch'
        startX: number
        startY: number
        originX: number
        originY: number
        originScale: number
        dist: number
        moved: number
      }
    | null
  >(null)

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [composer, setComposer] = useState(false)
  const [hubId, setHubId] = useState<SubjectId>('math')
  const [draft, setDraft] = useState('')
  const [gemId, setGemId] = useState<string | null>(null)

  const collapsed = useMemo(() => new Set(data.collapsed), [data.collapsed])
  const boxes = useMemo(
    () => layoutGraph(data.nodes, data.edges, collapsed),
    [data.nodes, data.edges, collapsed],
  )
  const byId = useMemo(() => nodeMap(data.nodes), [data.nodes])
  const focusSet = useMemo(() => (focusId ? neighborhood(focusId, data.edges) : null), [focusId, data.edges])

  function apply() {
    const world = worldRef.current
    if (!world) return
    const { x, y, scale } = cam.current
    world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    world.dataset.scale = scale.toFixed(3)
  }

  function animateTo(target: Camera) {
    cancelAnimationFrame(anim.current)
    const from = { ...cam.current }
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 460)
      const e = 1 - (1 - t) ** 3
      cam.current = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        scale: from.scale + (target.scale - from.scale) * e,
      }
      apply()
      if (t < 1) anim.current = requestAnimationFrame(step)
    }
    anim.current = requestAnimationFrame(step)
  }

  function zoomAt(sx: number, sy: number, nextScale: number) {
    const prev = cam.current.scale
    const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale))
    const wx = (sx - cam.current.x) / prev
    const wy = (sy - cam.current.y) / prev
    cam.current.scale = scale
    cam.current.x = sx - wx * scale
    cam.current.y = sy - wy * scale
  }

  function frame(list: Box[], scaleCap = 1.15) {
    const viewport = viewportRef.current
    if (!viewport || !list.length) return
    const rect = viewport.getBoundingClientRect()
    const bounds = boundsOf(list)
    const top = 92
    const bottom = 150
    const pad = 28
    const scale = Math.max(
      MIN_SCALE,
      Math.min(scaleCap, (rect.width - pad * 2) / bounds.w, (rect.height - top - bottom) / bounds.h),
    )
    animateTo({
      scale,
      x: rect.width / 2 - bounds.cx * scale,
      y: top + (rect.height - top - bottom) / 2 - bounds.cy * scale,
    })
  }

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const rect = viewport.getBoundingClientRect()
    const top = 86
    const bottom = 148
    const next = {
      x: rect.width / 2,
      y: top + (rect.height - top - bottom) / 2,
      scale: 1,
    }
    cam.current = next
    homeCam.current = next
    apply()
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const box = viewport.getBoundingClientRect()
      zoomAt(event.clientX - box.left, event.clientY - box.top, cam.current.scale * Math.exp(-event.deltaY * 0.0015))
      apply()
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
    // Mount only. zoomAt/apply close over refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!focusId) return
    const ids = neighborhood(focusId, data.edges)
    frame([...boxes.values()].filter((box) => ids.has(box.id)), 1.2)
    // Frame when focus changes, not on every layout tweak.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId])

  function bright(node: TopicNode): boolean {
    if (focusSet) return focusSet.has(node.id)
    if (node.kind === 'me') return true
    const q = query.trim()
    if (q) {
      const self = matchesQuery(node, q)
      const child = data.nodes.some(
        (item) => item.kind === 'topic' && item.subjectId === node.subjectId && item.id !== node.id && matchesQuery(item, q),
      )
      if (!self && !(node.kind === 'hub' && child)) return false
    }
    if (subjectFilter.length && node.subjectId && !subjectFilter.includes(node.subjectId)) return false
    if (statusFilter.length && node.kind === 'topic' && !statusFilter.includes(node.status)) return false
    if (statusFilter.length && node.kind === 'hub') {
      const any = data.nodes.some(
        (item) => item.kind === 'topic' && item.subjectId === node.id && statusFilter.includes(item.status),
      )
      if (!any) return false
    }
    return true
  }

  function hitNode(wx: number, wy: number): string | null {
    const ordered = [...boxes.values()].sort((a, b) => {
      const rank = (id: string) => (byId.get(id)?.kind === 'topic' ? 0 : byId.get(id)?.kind === 'hub' ? 1 : 2)
      return rank(a.id) - rank(b.id)
    })
    for (const box of ordered) {
      if (Math.abs(wx - box.x) <= box.w / 2 && Math.abs(wy - box.y) <= box.h / 2) return box.id
    }
    return null
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    cancelAnimationFrame(anim.current)
    if (pointers.current.size === 1) {
      gesture.current = {
        mode: 'pan',
        startX: event.clientX,
        startY: event.clientY,
        originX: cam.current.x,
        originY: cam.current.y,
        originScale: cam.current.scale,
        dist: 0,
        moved: 0,
      }
    } else if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = {
        mode: 'pinch',
        startX: (a.x + b.x) / 2,
        startY: (a.y + b.y) / 2,
        originX: cam.current.x,
        originY: cam.current.y,
        originScale: cam.current.scale,
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        moved: 0,
      }
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const current = gesture.current
    if (!current) return
    if (current.mode === 'pan' && pointers.current.size === 1) {
      const dx = event.clientX - current.startX
      const dy = event.clientY - current.startY
      current.moved = Math.max(current.moved, Math.hypot(dx, dy))
      cam.current.x = current.originX + dx
      cam.current.y = current.originY + dy
      apply()
    } else if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1
      const rect = viewportRef.current!.getBoundingClientRect()
      const sx = (a.x + b.x) / 2 - rect.left
      const sy = (a.y + b.y) / 2 - rect.top
      const startSx = current.startX - rect.left
      const startSy = current.startY - rect.top
      const wx = (startSx - current.originX) / current.originScale
      const wy = (startSy - current.originY) / current.originScale
      const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, current.originScale * (dist / current.dist)))
      cam.current.scale = scale
      cam.current.x = sx - wx * scale
      cam.current.y = sy - wy * scale
      current.moved = 40
      apply()
    }
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const current = gesture.current
    pointers.current.delete(event.pointerId)
    if (pointers.current.size === 0) {
      if (current?.mode === 'pan' && current.moved < 8) onTap(current.startX, current.startY)
      gesture.current = null
    } else if (pointers.current.size === 1) {
      const remaining = [...pointers.current.values()][0]
      gesture.current = {
        mode: 'pan',
        startX: remaining.x,
        startY: remaining.y,
        originX: cam.current.x,
        originY: cam.current.y,
        originScale: cam.current.scale,
        dist: 0,
        moved: 24,
      }
    }
  }

  function onTap(clientX: number, clientY: number) {
    const viewport = viewportRef.current
    if (!viewport) return
    const rect = viewport.getBoundingClientRect()
    const wx = (clientX - rect.left - cam.current.x) / cam.current.scale
    const wy = (clientY - rect.top - cam.current.y) / cam.current.scale
    const nodeId = hitNode(wx, wy)
    if (nodeId) {
      tap('light')
      if (link) {
        completeLink(nodeId)
        return
      }
      setGemId(null)
      openNode(nodeId)
      return
    }
    if (!showOverlaps) return
    for (const edge of data.edges) {
      if (edge.type !== 'overlap') continue
      const gem = gemPoint(edge, boxes)
      if (!gem) continue
      if (Math.hypot(wx - gem.x, wy - gem.y) < 18) {
        tap('light')
        setGemId(edge.id)
        return
      }
    }
    setGemId(null)
  }

  const results = query.trim()
    ? data.nodes
        .filter((node) => node.kind !== 'me' && matchesQuery(node, query))
        .slice(0, 8)
    : []
  const gem = gemId ? data.edges.find((edge) => edge.id === gemId) : undefined
  const filterCount = statusFilter.length + subjectFilter.length

  return (
    <div className="map-screen">
      <div
        className="map-viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="map-world" ref={worldRef}>
          <div className="map-grid" />
          <svg className="map-edges" width="1" height="1">
            <defs>
              <marker id="prereq-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0 0 L7 3 L0 6 Z" fill="currentColor" />
              </marker>
              <radialGradient id="meGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e3a15a" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#e3a15a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="0" cy="0" r="150" fill="url(#meGlow)" />
            {data.edges.map((edge) => {
              const from = boxes.get(edge.from)
              const to = boxes.get(edge.to)
              if (!from || !to) return null
              const start = boundaryPoint(from, to)
              const end = boundaryPoint(to, from)
              const fromNode = byId.get(edge.from)
              const toNode = byId.get(edge.to)
              const dim =
                (fromNode && !bright(fromNode)) || (toNode && !bright(toNode)) || (edge.type === 'overlap' && !showOverlaps)
              if (edge.type === 'overlap' && !showOverlaps) return null
              const subject = toNode?.subjectId ?? fromNode?.subjectId
              const color =
                edge.type === 'overlap'
                  ? '#e3a15a'
                  : edge.type === 'prerequisite'
                    ? 'var(--faint)'
                    : subjectColor(subject, theme)
              const path = edgePath(edge, start, end)
              return (
                <path
                  key={edge.id}
                  d={path.d}
                  fill="none"
                  stroke={color}
                  strokeWidth={edge.type === 'overlap' ? 1.7 : 1.35}
                  strokeDasharray={edge.type === 'hierarchy' ? undefined : '5 7'}
                  strokeLinecap="round"
                  markerEnd={edge.type === 'prerequisite' ? 'url(#prereq-arrow)' : undefined}
                  opacity={dim ? 0.06 : edge.type === 'overlap' ? 0.9 : 0.55}
                  className={dim ? 'edge-dim' : undefined}
                />
              )
            })}
          </svg>
          {[...boxes.values()]
            .map((box) => byId.get(box.id))
            .filter((node): node is TopicNode => Boolean(node))
            .sort((a, b) => kindRank(a) - kindRank(b))
            .map((node) => {
              const box = boxes.get(node.id)!
              const color = subjectColor(node.subjectId, theme)
              const dim = !bright(node)
              const selected = activeId === node.id || focusId === node.id
              if (node.kind === 'me') {
                return (
                  <div
                    key={node.id}
                    data-id={node.id}
                    className={`node node-me${dim ? ' is-dim' : ''}${selected ? ' is-selected' : ''}`}
                    style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
                  >
                    <span className="me-title">Me</span>
                    <span className="me-sub">Nathan</span>
                  </div>
                )
              }
              if (node.kind === 'hub') {
                const count = childrenOf(data.edges, node.id).length
                const folded = data.collapsed.includes(node.id)
                return (
                  <div
                    key={node.id}
                    data-id={node.id}
                    className={`node node-hub${dim ? ' is-dim' : ''}${selected ? ' is-selected' : ''}`}
                    style={{
                      left: box.x,
                      top: box.y,
                      width: box.w,
                      height: box.h,
                      ['--subject' as string]: color,
                    }}
                  >
                    <Icon name={node.subjectId ?? 'math'} size={16} />
                    <span className="hub-label">{node.short}</span>
                    {folded && <span className="hub-count">{count}</span>}
                  </div>
                )
              }
              return (
                <div
                  key={node.id}
                  data-id={node.id}
                  data-status={node.status}
                  className={`node node-topic${dim ? ' is-dim' : ''}${selected ? ' is-selected' : ''}`}
                  style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
                >
                  <span className="topic-label">{node.short}</span>
                </div>
              )
            })}
          {showOverlaps &&
            focusSet &&
            data.edges
              .filter((edge) => edge.type === 'overlap' && (focusSet.has(edge.from) || focusSet.has(edge.to)))
              .map((edge) => {
                const point = gemPoint(edge, boxes)
                if (!point) return null
                const fromNode = byId.get(edge.from)
                const toNode = byId.get(edge.to)
                const dim = (fromNode && !bright(fromNode)) || (toNode && !bright(toNode))
                if (dim && focusSet) return null
                return (
                  <span
                    key={`gem-${edge.id}`}
                    className="overlap-gem"
                    style={{ left: point.x, top: point.y, opacity: dim ? 0.15 : 1 }}
                  />
                )
              })}
        </div>
      </div>

      <div className="map-chrome">
        <div className="chrome-row">
          <div className="glass brand-pill">
            <span className="brand-dot" />
            Learning Hub
          </div>
          <div className="icon-row">
            <button
              className="icon-btn"
              aria-label="Search the map"
              aria-pressed={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open)
                setFiltersOpen(false)
              }}
            >
              <Icon name="search" size={18} />
            </button>
            <button
              className="icon-btn"
              aria-label="Filter the map"
              aria-pressed={filtersOpen || filterCount > 0}
              onClick={() => {
                setFiltersOpen((open) => !open)
                setSearchOpen(false)
              }}
            >
              <Icon name="sliders" size={18} />
            </button>
            <button className="icon-btn" aria-label="Settings" onClick={() => store.setSettingsOpen(true)}>
              <Icon name="gear" size={18} />
            </button>
          </div>
        </div>
        <p className="map-hint">
          {data.settings.dismissedHint
            ? 'Pinch to zoom. Drag to look around. Tap a node.'
            : 'Statuses are a starting guess. Tap any node and correct them.'}
        </p>
        {searchOpen && (
          <div className="glass search-drop">
            <div className="search-wrap">
              <span className="icon">
                <Icon name="search" size={16} />
              </span>
              <input
                className="text-input"
                autoFocus
                placeholder="Find a topic"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Find a topic"
              />
            </div>
            {results.map((node) => (
              <button
                key={node.id}
                className="search-hit"
                onClick={() => {
                  const box = boxes.get(node.id)
                  if (box) {
                    const rect = viewportRef.current!.getBoundingClientRect()
                    animateTo({
                      scale: Math.max(cam.current.scale, 1),
                      x: rect.width / 2 - box.x * Math.max(cam.current.scale, 1),
                      y: rect.height * 0.4 - box.y * Math.max(cam.current.scale, 1),
                    })
                  }
                  openNode(node.id)
                  setSearchOpen(false)
                }}
              >
                <strong>{node.label}</strong>
                <small>{SUBJECTS.find((subject) => subject.id === node.subjectId)?.name}</small>
              </button>
            ))}
            {query.trim() && results.length === 0 && <p className="fine">Nothing on the map matches.</p>}
          </div>
        )}
        {filtersOpen && (
          <div className="glass filter-panel">
            <h3>Status</h3>
            <div className="chip-row">
              {(['known', 'learning', 'next'] as Status[]).map((status) => (
                <button
                  key={status}
                  className="chip"
                  aria-pressed={statusFilter.includes(status)}
                  onClick={() => toggleStatus(status)}
                >
                  {status === 'known' ? 'Known' : status === 'learning' ? 'Learning' : 'Next'}
                </button>
              ))}
            </div>
            <h3>Subject</h3>
            <div className="chip-row">
              {SUBJECTS.map((subject) => (
                <button
                  key={subject.id}
                  className="chip"
                  aria-pressed={subjectFilter.includes(subject.id)}
                  onClick={() => toggleSubject(subject.id)}
                >
                  {subject.mapLabel}
                </button>
              ))}
            </div>
            <h3>Lines</h3>
            <button
              className="chip"
              aria-pressed={showOverlaps}
              onClick={() => setShowOverlaps(!showOverlaps)}
            >
              {showOverlaps ? 'Overlaps on' : 'Overlaps off'}
            </button>
            {filterCount > 0 && (
              <button className="text-btn" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      <button
        className="map-add press"
        aria-label="Add a topic"
        onClick={() => {
          tap('light')
          setComposer(true)
        }}
      >
        <Icon name="plus" size={22} />
      </button>
      <div className="map-tools">
        <button
          className="icon-btn"
          aria-label="Zoom out"
          onClick={() => {
            const rect = viewportRef.current!.getBoundingClientRect()
            zoomAt(rect.width / 2, rect.height / 2, cam.current.scale / 1.2)
            apply()
          }}
        >
          <Icon name="minus" size={18} />
        </button>
        <button
          className="icon-btn"
          aria-label="Zoom in"
          onClick={() => {
            const rect = viewportRef.current!.getBoundingClientRect()
            zoomAt(rect.width / 2, rect.height / 2, cam.current.scale * 1.2)
            apply()
          }}
        >
          <Icon name="plus" size={18} />
        </button>
        <button className="icon-btn" aria-label="Fit the map" onClick={() => frame([...boxes.values()], 1)}>
          <Icon name="fit" size={18} />
        </button>
        <button className="icon-btn" aria-label="Recenter" onClick={() => animateTo(homeCam.current)}>
          <Icon name="locate" size={18} />
        </button>
      </div>

      {focusId && (
        <div className="focus-banner glass">
          <div>
            <strong>Neighborhood</strong>
            <span>{byId.get(focusId)?.label}</span>
          </div>
          <button className="ghost" type="button" onClick={() => setFocus(null)}>
            Done
          </button>
        </div>
      )}

      {gem && !focusId && (
        <div className="focus-banner glass">
          <div>
            <strong>
              {byId.get(gem.from)?.short} · {byId.get(gem.to)?.short}
            </strong>
            <span>{gem.note}</span>
          </div>
          <button className="icon-btn" aria-label="Close overlap note" onClick={() => setGemId(null)}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      {composer && (
        <form
          className="composer glass"
          onSubmit={(event) => {
            event.preventDefault()
            const id = store.addTopic(hubId, draft)
            if (!id) return
            tap('success')
            setDraft('')
            setComposer(false)
            openNode(id)
          }}
        >
          <h3>New topic</h3>
          <input
            className="text-input"
            placeholder="Name it"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Topic name"
          />
          <div className="chip-row">
            {SUBJECTS.map((subject) => (
              <button
                key={subject.id}
                type="button"
                className="chip"
                aria-pressed={hubId === subject.id}
                onClick={() => setHubId(subject.id)}
              >
                {subject.mapLabel}
              </button>
            ))}
          </div>
          <div className="btn-row" style={{ marginTop: 8 }}>
            <button className="ghost" type="button" onClick={() => setComposer(false)}>
              Cancel
            </button>
            <button className="primary" type="submit" disabled={!draft.trim()}>
              Add
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function kindRank(node: TopicNode): number {
  if (node.kind === 'topic') return 0
  if (node.kind === 'hub') return 1
  return 2
}

function edgePath(edge: Edge, start: { x: number; y: number }, end: { x: number; y: number }): { d: string } {
  if (edge.type === 'hierarchy') {
    return { d: `M ${start.x} ${start.y} L ${end.x} ${end.y}` }
  }
  const dx = end.x - start.x
  const dy = end.y - start.y
  const len = Math.hypot(dx, dy) || 1
  const mx = (start.x + end.x) / 2
  const my = (start.y + end.y) / 2
  const px = -dy / len
  const py = dx / len
  const outward = Math.hypot(mx + px, my + py) >= Math.hypot(mx - px, my - py) ? 1 : -1
  const bend = outward * Math.min(200, Math.max(36, len * (edge.type === 'overlap' ? 0.2 : 0.08)))
  const cx = mx + px * bend
  const cy = my + py * bend
  return { d: `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}` }
}

function gemPoint(edge: Edge, boxes: Map<string, Box>): { x: number; y: number } | null {
  const from = boxes.get(edge.from)
  const to = boxes.get(edge.to)
  if (!from || !to || edge.type !== 'overlap') return null
  const start = boundaryPoint(from, to)
  const end = boundaryPoint(to, from)
  const dx = end.x - start.x
  const dy = end.y - start.y
  const len = Math.hypot(dx, dy) || 1
  const mx = (start.x + end.x) / 2
  const my = (start.y + end.y) / 2
  const px = -dy / len
  const py = dx / len
  const outward = Math.hypot(mx + px, my + py) >= Math.hypot(mx - px, my - py) ? 1 : -1
  const bend = outward * Math.min(200, Math.max(36, len * 0.2))
  const cx = mx + px * bend
  const cy = my + py * bend
  return { x: 0.25 * start.x + 0.5 * cx + 0.25 * end.x, y: 0.25 * start.y + 0.5 * cy + 0.25 * end.y }
}
