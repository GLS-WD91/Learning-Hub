import { SUBJECTS, subjectColor } from '../data/subjects'
import { shortDate, weekLabel } from '../lib/dates'
import { knownPerWeek, minutesBySubject, subjectStats } from '../lib/selectors'
import { useStore } from '../state/store'
import { Icon } from './Icon'

export function ProgressScreen() {
  const store = useStore()
  const { data } = store
  const theme = data.settings.theme
  const stats = subjectStats(data.nodes)
  const known = stats.reduce((sum, stat) => sum + stat.known, 0)
  const total = stats.reduce((sum, stat) => sum + stat.total, 0)
  const weeks = knownPerWeek(data.events)
  const maxWeek = Math.max(1, ...weeks.map((week) => week.count))
  const minutes = minutesBySubject(data.logs)
  const maxMinutes = Math.max(1, ...minutes.map((row) => row.minutes))
  const logs = [...data.logs].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  return (
    <div className="screen">
      <header className="topbar">
        <h1>Progress</h1>
        <button className="icon-btn" aria-label="Settings" onClick={() => store.setSettingsOpen(true)}>
          <Icon name="gear" size={18} />
        </button>
      </header>
      <div className="screen-scroll">
        <div className="stat-hero">
          <p className="num">{known}</p>
          <p>
            topics marked Known
            <br />
            out of {total}
          </p>
        </div>

        <div className="section-head">
          <h2>Mastery</h2>
        </div>
        <div className="mastery">
          {stats.map((stat) => {
            const subject = SUBJECTS.find((item) => item.id === stat.id)!
            const knownW = stat.total ? (stat.known / stat.total) * 100 : 0
            const learnW = stat.total ? (stat.learning / stat.total) * 100 : 0
            return (
              <div key={stat.id} className="mastery-row">
                <span style={{ color: subjectColor(subject.id, theme) }}>{subject.mapLabel}</span>
                <div className="track" aria-hidden>
                  <i className="known" style={{ width: `${knownW}%` }} />
                  <i className="learning" style={{ width: `${learnW}%` }} />
                </div>
                <small>
                  {stat.known}/{stat.total}
                </small>
              </div>
            )
          })}
        </div>

        <div className="section-head">
          <h2>Known per week</h2>
        </div>
        <div className="card" style={{ padding: '14px 12px 8px' }}>
          <svg className="week-chart" viewBox="0 0 320 148" role="img" aria-label="Topics marked known per week">
            {weeks.map((week, index) => {
              const gap = 8
              const bw = (320 - gap * (weeks.length - 1)) / weeks.length
              const h = week.count === 0 ? 4 : Math.max(8, (week.count / maxWeek) * 104)
              const x = index * (bw + gap)
              const y = 110 - h
              return (
                <g key={week.start}>
                  <rect className={week.count ? 'bar-on' : 'bar-off'} x={x} y={y} width={bw} height={h} rx="5" />
                  {index % 2 === 0 && (
                    <text x={x + bw / 2} y="132" textAnchor="middle">
                      {weekLabel(week.start)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
          <p className="fine" style={{ padding: '0 6px 8px' }}>
            {weeks.some((week) => week.count > 0)
              ? 'Each bar is a topic you moved to Known that week.'
              : 'Mark a topic Known and the week it happened will stand up here.'}
          </p>
        </div>

        <div className="section-head">
          <h2>Time by subject</h2>
        </div>
        {minutes.length === 0 ? (
          <div className="empty">
            <strong>No minutes logged.</strong>
            Save a session on Today and the time gathers here.
          </div>
        ) : (
          <div className="card" style={{ padding: '8px 14px 14px' }}>
            {minutes.map((row) => (
              <div key={row.id} className="time-row">
                <b style={{ color: subjectColor(row.id, theme) }}>
                  {SUBJECTS.find((subject) => subject.id === row.id)?.mapLabel}
                </b>
                <div className="time-bar">
                  <span
                    style={{
                      width: `${(row.minutes / maxMinutes) * 100}%`,
                      background: subjectColor(row.id, theme),
                    }}
                  />
                </div>
                <small>{row.minutes}m</small>
              </div>
            ))}
          </div>
        )}

        <div className="section-head">
          <h2>Journal</h2>
        </div>
        {logs.length === 0 ? (
          <div className="empty">
            <strong>The journal is empty.</strong>
            One honest line a day is enough. It stays on this phone.
          </div>
        ) : (
          <div className="stack" style={{ display: 'grid', gap: 10 }}>
            {logs.map((log) => {
              const subject = SUBJECTS.find((item) => item.id === log.subjectId)
              return (
                <article key={log.id} className="journal-item">
                  <header>
                    <span>{shortDate(log.date)}</span>
                    <span>
                      {log.minutes} min{subject ? ` · ${subject.mapLabel}` : ''}
                    </span>
                  </header>
                  <p>{log.text}</p>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
