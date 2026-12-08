import { useState } from 'react'
import { SUBJECTS, subjectColor } from '../data/subjects'
import { greeting, localISODate, longDate } from '../lib/dates'
import { tap } from '../lib/haptics'
import { loggedToday, nextUp, nodeMap, overlapOfDay, streakCount, subjectStats } from '../lib/selectors'
import { useStore } from '../state/store'
import type { SubjectId } from '../types'
import { Icon } from './Icon'
import { Ring } from './Ring'

export function Home() {
  const store = useStore()
  const { data, openNode, setTab, clearFilters, toggleSubject, setFocus, dismissHint, dismissInstall } = store
  const theme = data.settings.theme
  const stats = subjectStats(data.nodes)
  const upcoming = nextUp(data.nodes, data.edges)
  const byId = nodeMap(data.nodes)
  const overlap = overlapOfDay(data.edges)
  const overlapA = overlap ? byId.get(overlap.from) : undefined
  const overlapB = overlap ? byId.get(overlap.to) : undefined
  const streak = streakCount(data.logs)
  const covered = loggedToday(data.logs)
  const [text, setText] = useState('')
  const [minutes, setMinutes] = useState(25)
  const [subjectId, setSubjectId] = useState<SubjectId | null>(null)
  const [error, setError] = useState('')
  const installed =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true

  return (
    <div className="screen">
      <header className="topbar">
        <div>
          <p className="kicker">{longDate()}</p>
        </div>
        <button className="icon-btn" aria-label="Settings" onClick={() => store.setSettingsOpen(true)}>
          <Icon name="gear" size={18} />
        </button>
      </header>
      <div className="screen-scroll">
        <h1 className="display">
          <em>{greeting()}</em>
          Nathan.
        </h1>
        <p className="lede">Mill, math, markets, and the field — one map, on this phone.</p>

        {!data.settings.dismissedHint && (
          <div className="hint">
            <div>
              <strong>Statuses are a starting guess.</strong>
              <p>Trading tools lean Known or Learning. Math and physics fundamentals are mostly Next. Change anything that isn’t true.</p>
            </div>
            <button className="icon-btn" aria-label="Dismiss" onClick={dismissHint}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        <section className={streak > 0 ? 'streak is-live' : 'streak'}>
          <div className="streak-badge" aria-hidden>
            <Icon name="flame" />
          </div>
          <div>
            <strong>{streak === 0 ? 'No streak yet' : `${streak} day streak`}</strong>
            <p>
              {streak === 0
                ? 'Log a session today and it begins.'
                : covered
                  ? 'Today is covered.'
                  : 'Log today to keep it alive.'}
            </p>
          </div>
        </section>

        <div className="section-head">
          <h2>Subjects</h2>
          <button className="text-btn" onClick={() => setTab('progress')}>
            Progress
          </button>
        </div>
        <div className="ring-row">
          {stats.map((stat) => {
            const subject = SUBJECTS.find((item) => item.id === stat.id)!
            const color = subjectColor(subject.id, theme)
            return (
              <button
                key={stat.id}
                className="ring-card press"
                onClick={() => {
                  tap('light')
                  clearFilters()
                  toggleSubject(subject.id)
                  setTab('library')
                }}
              >
                <Ring value={stat.ring} color={color} size={64} stroke={6}>
                  {stat.known}
                </Ring>
                <span>{subject.mapLabel}</span>
                <small>
                  {stat.known}/{stat.total} known
                </small>
              </button>
            )
          })}
        </div>

        <div className="section-head">
          <h2>Next up</h2>
        </div>
        <div className="next-list">
          {upcoming.length === 0 && (
            <div className="empty">
              <strong>Nothing is waiting.</strong>
              Every ready topic is already in motion. Mark something Next, or clear a prerequisite.
            </div>
          )}
          {upcoming.map((item) => {
            const color = subjectColor(item.node.subjectId, theme)
            const subject = SUBJECTS.find((entry) => entry.id === item.node.subjectId)
            return (
              <button
                key={item.node.id}
                className="next-card press"
                style={{ ['--subject' as string]: color }}
                onClick={() => {
                  tap('light')
                  openNode(item.node.id)
                }}
              >
                <span className="eyebrow">{subject?.name}</span>
                <strong>{item.node.label}</strong>
                <Icon name="chevron" size={18} className="chev" />
                <p>{item.reason}</p>
              </button>
            )
          })}
        </div>

        {overlap && overlapA && overlapB && (
          <>
            <div className="section-head">
              <h2>Overlap of the day</h2>
            </div>
            <article className="overlap-hero">
              <p className="kicker">Why these touch</p>
              <div className="pair">
                <button
                  className="pair-node"
                  style={{ ['--subject' as string]: subjectColor(overlapA.subjectId, theme) }}
                  onClick={() => openNode(overlapA.id)}
                >
                  {overlapA.short}
                </button>
                <div className="pair-line" />
                <button
                  className="pair-node"
                  style={{ ['--subject' as string]: subjectColor(overlapB.subjectId, theme) }}
                  onClick={() => openNode(overlapB.id)}
                >
                  {overlapB.short}
                </button>
              </div>
              <p>{overlap.note}</p>
              <button
                className="text-btn"
                style={{ marginTop: 10 }}
                onClick={() => {
                  tap('light')
                  setFocus(overlapA.id)
                  setTab('map')
                }}
              >
                Show on the map
              </button>
            </article>
          </>
        )}

        <div className="section-head">
          <h2>Today’s log</h2>
          <span className="fine">{localISODate()}</span>
        </div>
        <form
          className="log-card"
          onSubmit={(event) => {
            event.preventDefault()
            if (!text.trim()) {
              setError('Write one line about what you studied.')
              return
            }
            tap('success')
            store.addLog({ text, minutes, subjectId, topicId: null })
            setText('')
            setError('')
          }}
        >
          <textarea
            className="textarea"
            placeholder="What did you actually work on?"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError('')
            }}
          />
          <div className="minute-row" role="group" aria-label="Minutes">
            {[15, 25, 45, 60].map((value) => (
              <button
                key={value}
                type="button"
                className="chip"
                aria-pressed={minutes === value}
                onClick={() => {
                  tap('light')
                  setMinutes(value)
                }}
              >
                {value} min
              </button>
            ))}
          </div>
          <div className="chip-row" role="group" aria-label="Subject">
            <button
              type="button"
              className="chip"
              aria-pressed={subjectId === null}
              onClick={() => setSubjectId(null)}
            >
              Any
            </button>
            {SUBJECTS.map((subject) => (
              <button
                key={subject.id}
                type="button"
                className="chip"
                aria-pressed={subjectId === subject.id}
                onClick={() => setSubjectId(subject.id)}
              >
                {subject.mapLabel}
              </button>
            ))}
          </div>
          {error && <p className="form-error">{error}</p>}
          <button className="primary" type="submit">
            Save session
          </button>
        </form>

        {!installed && !data.settings.dismissedInstall && (
          <div className="hint" style={{ marginTop: 16 }}>
            <div>
              <strong>Add it to your home screen.</strong>
              <p>iPhone: Safari, Share, Add to Home Screen. Android: Chrome, Install app. It opens full screen and works offline.</p>
            </div>
            <button className="icon-btn" aria-label="Dismiss install note" onClick={dismissInstall}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
        <div style={{ height: 12 }} />
      </div>
    </div>
  )
}
