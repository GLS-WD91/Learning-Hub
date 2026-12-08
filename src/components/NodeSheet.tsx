import { useEffect, useState } from 'react'
import { SUBJECTS, subjectColor } from '../data/subjects'
import { tap } from '../lib/haptics'
import { dependentsOf, isReady, nodeMap, overlapsOf, otherEnd, prereqsOf, topicsOf } from '../lib/selectors'
import { useStore } from '../state/store'
import type { Status, TopicNode } from '../types'
import { Icon } from './Icon'

export function NodeSheet() {
  const store = useStore()
  const { data, activeId, openNode, setStatus, setFocus, startLink, deleteNode, deleteEdge, toggleCollapsed, addLog } =
    store
  const node = data.nodes.find((item) => item.id === activeId) ?? null
  const [drag, setDrag] = useState(0)
  const [origin, setOrigin] = useState<number | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [label, setLabel] = useState('')
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [childName, setChildName] = useState('')

  useEffect(() => {
    setDrag(0)
    setConfirm(false)
    setLabel(node?.label ?? '')
    setResTitle('')
    setResUrl('')
    setChildName('')
  }, [node?.id, node?.label])

  useEffect(() => {
    if (!node) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') openNode(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [node, openNode])

  if (!node) return null

  const theme = data.settings.theme
  const byId = nodeMap(data.nodes)
  const subject = SUBJECTS.find((item) => item.id === node.subjectId)
  const color = subjectColor(node.subjectId, theme)
  const topics = node.kind === 'hub' ? topicsOf(data.nodes, node.subjectId ?? undefined) : []
  const prereqs = prereqsOf(data.edges, node.id)
    .map((id) => byId.get(id))
    .filter((item): item is TopicNode => Boolean(item))
  const dependents = dependentsOf(data.edges, node.id)
    .map((id) => byId.get(id))
    .filter((item): item is TopicNode => Boolean(item))
  const overlaps = overlapsOf(data.edges, node.id)
  const ready = node.kind !== 'topic' || isReady(node, data.edges, byId)
  const folded = data.collapsed.includes(node.id)

  function commitLabel() {
    const next = label.trim()
    if (!next || next === node?.label) return
    store.updateNode(node!.id, { label: next, short: node!.kind === 'topic' ? next : node!.short })
  }

  return (
    <>
      <button className="scrim" aria-label="Close details" onClick={() => openNode(null)} />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={node.label}
        style={drag ? { transform: `translateY(${drag}px)`, animation: 'none' } : undefined}
      >
        <div
          className="sheet-handle"
          onPointerDown={(event) => {
            setOrigin(event.clientY)
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (origin === null) return
            setDrag(Math.max(0, event.clientY - origin))
          }}
          onPointerUp={() => {
            if (drag > 110) openNode(null)
            setDrag(0)
            setOrigin(null)
          }}
        />
        <div className="sheet-body">
          <div className="sheet-color" style={{ background: node.kind === 'me' ? 'var(--brand)' : color }} />
          <p className="kicker">
            {node.kind === 'me' ? 'Center' : node.kind === 'hub' ? 'Subject' : subject?.name}
          </p>
          {node.kind === 'me' ? (
            <h2>Me</h2>
          ) : (
            <input
              className="text-input"
              aria-label="Name"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              onBlur={commitLabel}
              style={{
                fontFamily: 'var(--serif)',
                fontSize: 28,
                letterSpacing: '-0.03em',
                padding: '8px 10px',
                marginBottom: 8,
              }}
            />
          )}
          <p className="meta">
            {node.kind === 'topic'
              ? ready
                ? node.status === 'next'
                  ? 'Ready to start. Prerequisites are Known or already in motion.'
                  : node.status === 'learning'
                    ? 'In motion.'
                    : 'Marked known.'
                : `Waiting on ${prereqs
                    .filter((item) => item.status === 'next')
                    .map((item) => item.short)
                    .join(', ')}.`
              : node.kind === 'hub'
                ? `${topics.filter((item) => item.status === 'known').length} known · ${
                    topics.filter((item) => item.status === 'learning').length
                  } learning · ${topics.filter((item) => item.status === 'next').length} next`
                : 'The ten subjects hang off this point.'}
          </p>

          {node.kind === 'topic' && (
            <div className="status-switch" role="group" aria-label="Status">
              {(['known', 'learning', 'next'] as Status[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  data-status={status}
                  aria-pressed={node.status === status}
                  onClick={() => {
                    tap(status === 'known' ? 'success' : 'light')
                    setStatus(node.id, status)
                  }}
                >
                  {status === 'known' ? 'Known' : status === 'learning' ? 'Learning' : 'Next'}
                </button>
              ))}
            </div>
          )}

          <h3>Notes</h3>
          <textarea
            className="textarea"
            value={node.notes}
            placeholder="What do you want to remember?"
            onChange={(event) => store.updateNode(node.id, { notes: event.target.value })}
          />

          {node.kind === 'hub' && (
            <>
              <h3>Topics</h3>
              <div className="link-list">
                {topics.map((topic) => (
                  <div key={topic.id} className="link-item">
                    <button className="open" type="button" onClick={() => openNode(topic.id)}>
                      <strong>{topic.label}</strong>
                      <small>{topic.status}</small>
                    </button>
                    <span className="status-pip" data-status={topic.status} />
                  </div>
                ))}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  const id = store.addTopic(node.id, childName)
                  if (!id) return
                  tap('success')
                  setChildName('')
                  openNode(id)
                }}
                style={{ marginTop: 10 }}
              >
                <input
                  className="text-input"
                  placeholder="Add a topic under this hub"
                  value={childName}
                  onChange={(event) => setChildName(event.target.value)}
                  aria-label="New topic name"
                />
                <button className="primary" type="submit" disabled={!childName.trim()}>
                  Add topic
                </button>
              </form>
            </>
          )}

          {node.kind === 'topic' && (
            <>
              <h3>Builds on</h3>
              {prereqs.length === 0 && <p className="fine">No prerequisites yet.</p>}
              <div className="link-list">
                {prereqs.map((item) => {
                  const edge = data.edges.find(
                    (entry) => entry.type === 'prerequisite' && entry.from === item.id && entry.to === node.id,
                  )
                  return (
                    <div key={item.id} className="link-item">
                      <button className="open" type="button" onClick={() => openNode(item.id)}>
                        <strong>{item.label}</strong>
                        <small>{item.status}</small>
                      </button>
                      {edge && (
                        <button className="icon-mini" aria-label="Remove prerequisite" onClick={() => deleteEdge(edge.id)}>
                          <Icon name="close" size={14} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
              <h3>Required for</h3>
              {dependents.length === 0 && <p className="fine">Nothing lists this as a prerequisite.</p>}
              <div className="link-list">
                {dependents.map((item) => (
                  <div key={item.id} className="link-item">
                    <button className="open" type="button" onClick={() => openNode(item.id)}>
                      <strong>{item.label}</strong>
                      <small>{item.status}</small>
                    </button>
                  </div>
                ))}
              </div>
              <h3>Overlaps</h3>
              {overlaps.length === 0 && <p className="fine">No cross-links yet.</p>}
              <div className="link-list">
                {overlaps.map((edge) => {
                  const other = byId.get(otherEnd(edge, node.id))
                  if (!other) return null
                  return (
                    <div key={edge.id} className="link-item">
                      <button className="open" type="button" onClick={() => openNode(other.id)}>
                        <strong>{other.label}</strong>
                        <small>{edge.note}</small>
                      </button>
                      <button className="icon-mini" aria-label="Remove overlap" onClick={() => deleteEdge(edge.id)}>
                        <Icon name="close" size={14} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          <h3>Resources</h3>
          <div className="link-list">
            {node.resources.map((resource) => (
              <div key={resource.id} className="link-item resource">
                <a href={resource.url} target="_blank" rel="noreferrer">
                  {resource.title}
                </a>
                <button
                  className="icon-mini"
                  aria-label="Remove resource"
                  onClick={() => store.removeResource(node.id, resource.id)}
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const url = /^https?:\/\//i.test(resUrl.trim()) ? resUrl.trim() : `https://${resUrl.trim()}`
              store.addResource(node.id, { title: resTitle, url })
              setResTitle('')
              setResUrl('')
            }}
            style={{ display: 'grid', gap: 8, marginTop: 8 }}
          >
            <input
              className="text-input"
              placeholder="Link title"
              value={resTitle}
              onChange={(event) => setResTitle(event.target.value)}
              aria-label="Resource title"
            />
            <input
              className="text-input"
              placeholder="https://"
              inputMode="url"
              value={resUrl}
              onChange={(event) => setResUrl(event.target.value)}
              aria-label="Resource URL"
            />
            <button className="ghost" type="submit" disabled={!resTitle.trim() || !resUrl.trim()}>
              Add link
            </button>
          </form>

          {node.kind === 'topic' && (
            <>
              <h3>Log time on this</h3>
              <div className="minute-row">
                {[15, 25, 45].map((minutes) => (
                  <button
                    key={minutes}
                    className="chip"
                    type="button"
                    onClick={() => {
                      tap('success')
                      addLog({
                        text: `Studied ${node.label}.`,
                        minutes,
                        subjectId: node.subjectId,
                        topicId: node.id,
                      })
                    }}
                  >
                    {minutes} min
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="sheet-actions">
            <button
              className="ghost"
              type="button"
              onClick={() => {
                tap('light')
                setFocus(node.id)
                openNode(null)
              }}
            >
              Focus
            </button>
            {node.kind === 'hub' && (
              <button
                className="ghost"
                type="button"
                onClick={() => {
                  tap('light')
                  toggleCollapsed(node.id)
                }}
              >
                {folded ? 'Expand branch' : 'Collapse branch'}
              </button>
            )}
            {node.kind !== 'me' && (
              <>
                <button className="ghost" type="button" onClick={() => startLink(node.id, 'before')}>
                  Comes before…
                </button>
                <button className="ghost" type="button" onClick={() => startLink(node.id, 'builds-on')}>
                  Builds on…
                </button>
                <button className="ghost" type="button" onClick={() => startLink(node.id, 'overlap')}>
                  Overlaps with…
                </button>
              </>
            )}
          </div>

          {node.kind !== 'me' && !confirm && (
            <button className="danger-btn" style={{ marginTop: 16 }} type="button" onClick={() => setConfirm(true)}>
              <Icon name="trash" size={16} /> Delete {node.kind === 'hub' ? 'hub' : 'topic'}
            </button>
          )}
          {confirm && (
            <div className="confirm">
              <p>
                {node.kind === 'hub'
                  ? 'Delete this hub and every topic under it?'
                  : 'Delete this topic and its links?'}
              </p>
              <div className="btn-row">
                <button className="ghost" type="button" onClick={() => setConfirm(false)}>
                  Cancel
                </button>
                <button
                  className="danger-btn"
                  type="button"
                  onClick={() => {
                    tap('medium')
                    deleteNode(node.id)
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
