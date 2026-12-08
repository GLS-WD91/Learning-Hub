import { tap } from '../lib/haptics'
import { useStore } from '../state/store'
import type { TabId } from '../types'
import { Icon, type IconName } from './Icon'

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'map', label: 'Map', icon: 'map' },
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'library', label: 'Library', icon: 'library' },
  { id: 'progress', label: 'Progress', icon: 'progress' },
]

export function TabBar() {
  const { tab, setTab, settingsOpen } = useStore()
  return (
    <nav className="tabbar" aria-label="Sections">
      {TABS.map((item) => (
        <button
          key={item.id}
          className="tab"
          aria-current={!settingsOpen && tab === item.id ? 'page' : undefined}
          onClick={() => {
            if (tab !== item.id) tap('light')
            setTab(item.id)
          }}
        >
          <Icon name={item.icon} size={20} />
          {item.label}
        </button>
      ))}
    </nav>
  )
}
