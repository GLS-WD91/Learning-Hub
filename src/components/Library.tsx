import { SUBJECTS, subjectColor } from '../data/subjects'
import { tap } from '../lib/haptics'
import { matchesQuery, topicsOf } from '../lib/selectors'
import { useStore } from '../state/store'
import type { Status } from '../types'
import { Icon } from './Icon'

const STATUSES: { id: Status; label: string }[] = [
  { id: 'known', label: 'Known' },
  { id: 'learning', label: 'Learning' },
  { id: 'next', label: 'Next' },
]

export function Library() {
  const store = useStore()
  const { data, query, setQuery, statusFilter, toggleStatus, subjectFilter, openNode } = store
  const theme = data.settings.theme

  const groups = SUBJECTS.filter((subject) => !subjectFilter.length || subjectFilter.includes(subject.id))
    .map((subject) => {
      const topics = topicsOf(data.nodes, subject.id).filter((topic) => {
        if (statusFilter.length && !statusFilter.includes(topic.status)) return false
        return matchesQuery(topic, query)
      })
      return { subject, topics }
    })
    .filter((group) => group.topics.length || (!query && !statusFilter.length))

  return (
    <div className="screen">
      <header className="topbar">
        <h1>Library</h1>
        <button className="icon-btn" aria-label="Settings" onClick={() => store.setSettingsOpen(true)}>
          <Icon name="gear" size={18} />
        </button>
      </header>
      <div className="screen-scroll">
        <div className="library-sticky">
          <div className="search-wrap">
            <span className="icon">
              <Icon name="search" size={18} />
            </span>
            <input
              className="text-input"
              placeholder="Search topics and notes"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search topics"
            />
          </div>
          <div className="chip-row" role="group" aria-label="Filter by status">
            {STATUSES.map((status) => (
              <button
                key={status.id}
                className="chip"
                aria-pressed={statusFilter.includes(status.id)}
                onClick={() => {
                  tap('light')
                  toggleStatus(status.id)
                }}
              >
                {status.label}
              </button>
            ))}
            {(statusFilter.length > 0 || subjectFilter.length > 0 || query) && (
              <button className="chip" onClick={store.clearFilters}>
                Clear
              </button>
            )}
          </div>
        </div>

        {groups.every((group) => group.topics.length === 0) && (
          <div className="empty">
            <strong>No topics match.</strong>
            Try another word, or clear the filters.
          </div>
        )}

        {groups.map(({ subject, topics }) => (
          <section key={subject.id} className="subject-block">
            <header className="subject-head" style={{ ['--subject' as string]: subjectColor(subject.id, theme) }}>
              <span className="swatch">
                <Icon name={subject.id} size={16} />
              </span>
              <h2>{subject.name}</h2>
              <span className="count">
                {topics.filter((topic) => topic.status === 'known').length}/{topicsOf(data.nodes, subject.id).length}
              </span>
            </header>
            {topics.map((topic) => (
              <button
                key={topic.id}
                className="topic-row press"
                onClick={() => {
                  tap('light')
                  openNode(topic.id)
                }}
              >
                <span className="status-pip" data-status={topic.status} />
                <span>
                  <strong>{topic.label}</strong>
                  <p>{topic.notes || 'No notes yet'}</p>
                </span>
                <Icon name="chevron" size={18} className="row-chev" />
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
