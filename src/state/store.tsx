import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createSeed } from '../data/seed'
import { saveState, loadState } from '../lib/storage'
import { uid } from '../lib/id'
import { parentOf } from '../lib/selectors'
import type {
  AppData,
  Edge,
  LinkKind,
  LogEntry,
  Resource,
  Settings,
  Status,
  SubjectId,
  TabId,
  TopicNode,
} from '../types'

interface PendingOverlap {
  sourceId: string
  targetId: string
}

interface StoreValue {
  ready: boolean
  data: AppData
  tab: TabId
  setTab: (tab: TabId) => void
  settingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  activeId: string | null
  openNode: (id: string | null) => void
  focusId: string | null
  setFocus: (id: string | null) => void
  query: string
  setQuery: (query: string) => void
  statusFilter: Status[]
  subjectFilter: SubjectId[]
  toggleStatus: (status: Status) => void
  toggleSubject: (id: SubjectId) => void
  clearFilters: () => void
  showOverlaps: boolean
  setShowOverlaps: (show: boolean) => void
  link: { sourceId: string; kind: LinkKind } | null
  startLink: (sourceId: string, kind: LinkKind) => void
  cancelLink: () => void
  completeLink: (targetId: string) => void
  pendingOverlap: PendingOverlap | null
  commitOverlap: (note: string) => void
  cancelOverlap: () => void
  updateNode: (id: string, patch: Partial<Pick<TopicNode, 'label' | 'short' | 'notes'>>) => void
  setStatus: (id: string, status: Status) => void
  addTopic: (hubId: string, label: string) => string | null
  deleteNode: (id: string) => void
  deleteEdge: (id: string) => void
  toggleCollapsed: (id: string) => void
  addResource: (nodeId: string, resource: Omit<Resource, 'id'>) => void
  removeResource: (nodeId: string, resourceId: string) => void
  addLog: (entry: Omit<LogEntry, 'id' | 'createdAt' | 'date'> & { date?: string }) => void
  setTheme: (theme: Settings['theme']) => void
  dismissHint: () => void
  dismissInstall: () => void
  resetMap: () => void
  eraseJournal: () => void
  importData: (raw: string) => string | null
  toast: string | null
  flash: (message: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

function migrate(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Partial<AppData>
  if (value.version !== 1 || !Array.isArray(value.nodes) || !value.nodes.some((node) => node.kind === 'me')) {
    return null
  }
  const settings = value.settings
  return {
    version: 1,
    nodes: value.nodes,
    edges: Array.isArray(value.edges) ? value.edges : [],
    logs: Array.isArray(value.logs) ? value.logs : [],
    events: Array.isArray(value.events) ? value.events : [],
    collapsed: Array.isArray(value.collapsed) ? value.collapsed : [],
    settings: {
      theme: settings?.theme === 'light' ? 'light' : 'dark',
      dismissedHint: Boolean(settings?.dismissedHint),
      dismissedInstall: Boolean(settings?.dismissedInstall),
    },
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)
  const [tab, setTab] = useState<TabId>('map')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<Status[]>([])
  const [subjectFilter, setSubjectFilter] = useState<SubjectId[]>([])
  const [showOverlaps, setShowOverlaps] = useState(true)
  const [link, setLink] = useState<{ sourceId: string; kind: LinkKind } | null>(null)
  const [pendingOverlap, setPendingOverlap] = useState<PendingOverlap | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const saveTimer = useRef<number | null>(null)
  const toastTimer = useRef<number | null>(null)

  const persist = useCallback((next: AppData) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void saveState(next)
    }, 180)
  }, [])

  const commit = useCallback(
    (recipe: (current: AppData) => AppData) => {
      setData((current) => {
        if (!current) return current
        const next = recipe(current)
        persist(next)
        return next
      })
    },
    [persist],
  )

  useEffect(() => {
    let cancel = false
    void loadState().then((stored) => {
      if (cancel) return
      const migrated = stored ? migrate(stored) : null
      const initial = migrated ?? createSeed()
      setData(initial)
      document.documentElement.dataset.theme = initial.settings.theme
      if (!migrated) void saveState(initial)
    })
    return () => {
      cancel = true
    }
  }, [])

  const flash = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const openNode = useCallback((id: string | null) => {
    setActiveId(id)
  }, [])

  const value = useMemo<StoreValue | null>(() => {
    if (!data) return null

    const setTheme = (theme: Settings['theme']) => {
      document.documentElement.dataset.theme = theme
      const meta = document.querySelector('meta[name="theme-color"]')
      meta?.setAttribute('content', theme === 'light' ? '#f3efe6' : '#100e0c')
      try {
        localStorage.setItem('lh-theme', theme)
      } catch {
        /* ignore */
      }
      commit((current) => ({ ...current, settings: { ...current.settings, theme } }))
    }

    return {
      ready: true,
      data,
      tab,
      setTab: (next) => {
        setTab(next)
        setSettingsOpen(false)
      },
      settingsOpen,
      setSettingsOpen,
      activeId,
      openNode,
      focusId,
      setFocus: (id) => {
        if (id) {
          const parent = parentOf(data.edges, id)
          if (parent && data.collapsed.includes(parent)) {
            commit((current) => ({
              ...current,
              collapsed: current.collapsed.filter((item) => item !== parent),
            }))
          }
        }
        setFocusId(id)
      },
      query,
      setQuery,
      statusFilter,
      subjectFilter,
      toggleStatus: (status) =>
        setStatusFilter((current) =>
          current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
        ),
      toggleSubject: (id) =>
        setSubjectFilter((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        ),
      clearFilters: () => {
        setStatusFilter([])
        setSubjectFilter([])
        setQuery('')
      },
      showOverlaps,
      setShowOverlaps,
      link,
      startLink: (sourceId, kind) => {
        setLink({ sourceId, kind })
        setActiveId(null)
        setTab('map')
        setSettingsOpen(false)
      },
      cancelLink: () => setLink(null),
      completeLink: (targetId) => {
        if (!link || targetId === link.sourceId) return
        const source = data.nodes.find((node) => node.id === link.sourceId)
        const target = data.nodes.find((node) => node.id === targetId)
        if (!source || !target || source.kind === 'me' || target.kind === 'me') {
          flash('Link two subjects or topics.')
          return
        }
        if (link.kind === 'overlap') {
          const exists = data.edges.some(
            (edge) =>
              edge.type === 'overlap' &&
              ((edge.from === source.id && edge.to === target.id) ||
                (edge.from === target.id && edge.to === source.id)),
          )
          if (exists) {
            flash('That overlap is already on the map.')
            setLink(null)
            return
          }
          setPendingOverlap({ sourceId: source.id, targetId: target.id })
          setLink(null)
          return
        }
        const from = link.kind === 'before' ? source.id : target.id
        const to = link.kind === 'before' ? target.id : source.id
        const exists = data.edges.some(
          (edge) => edge.type === 'prerequisite' && edge.from === from && edge.to === to,
        )
        if (exists) {
          flash('That prerequisite is already set.')
          setLink(null)
          return
        }
        const edge: Edge = { id: uid('edge'), from, to, type: 'prerequisite' }
        commit((current) => ({ ...current, edges: [...current.edges, edge] }))
        setLink(null)
        flash('Prerequisite linked.')
      },
      pendingOverlap,
      commitOverlap: (note) => {
        const text = note.trim()
        if (!pendingOverlap || !text) return
        const edge: Edge = {
          id: uid('edge'),
          from: pendingOverlap.sourceId,
          to: pendingOverlap.targetId,
          type: 'overlap',
          note: text,
        }
        commit((current) => ({ ...current, edges: [...current.edges, edge] }))
        setPendingOverlap(null)
        flash('Overlap drawn.')
      },
      cancelOverlap: () => setPendingOverlap(null),
      updateNode: (id, patch) => {
        commit((current) => ({
          ...current,
          nodes: current.nodes.map((node) => {
            if (node.id !== id) return node
            const label = patch.label?.trim()
            return {
              ...node,
              ...patch,
              label: label || node.label,
              short: patch.short?.trim() || (label ? label : node.short),
            }
          }),
        }))
      },
      setStatus: (id, status) => {
        const node = data.nodes.find((item) => item.id === id)
        if (!node || node.status === status || node.kind !== 'topic') return
        commit((current) => ({
          ...current,
          nodes: current.nodes.map((item) => (item.id === id ? { ...item, status } : item)),
          events: [
            ...current.events,
            { id: uid('evt'), at: new Date().toISOString(), topicId: id, to: status },
          ],
        }))
      },
      addTopic: (hubId, label) => {
        const name = label.trim()
        const hub = data.nodes.find((node) => node.id === hubId && node.kind === 'hub')
        if (!hub || !name) return null
        const id = uid('topic')
        const order = data.nodes.filter((node) => node.subjectId === hub.subjectId).length + 1
        const topic: TopicNode = {
          id,
          kind: 'topic',
          subjectId: hub.subjectId,
          label: name,
          short: name,
          status: 'next',
          notes: '',
          resources: [],
          order,
        }
        const edge: Edge = { id: uid('edge'), from: hub.id, to: id, type: 'hierarchy' }
        commit((current) => ({
          ...current,
          nodes: [...current.nodes, topic],
          edges: [...current.edges, edge],
          collapsed: current.collapsed.filter((item) => item !== hub.id),
        }))
        return id
      },
      deleteNode: (id) => {
        const node = data.nodes.find((item) => item.id === id)
        if (!node || node.kind === 'me') return
        const drop = new Set<string>([id])
        if (node.kind === 'hub') {
          for (const edge of data.edges) {
            if (edge.type === 'hierarchy' && edge.from === id) drop.add(edge.to)
          }
        }
        commit((current) => ({
          ...current,
          nodes: current.nodes.filter((item) => !drop.has(item.id)),
          edges: current.edges.filter((edge) => !drop.has(edge.from) && !drop.has(edge.to)),
          collapsed: current.collapsed.filter((item) => !drop.has(item)),
        }))
        if (activeId && drop.has(activeId)) setActiveId(null)
        if (focusId && drop.has(focusId)) setFocusId(null)
        flash(node.kind === 'hub' ? 'Hub removed.' : 'Topic removed.')
      },
      deleteEdge: (id) => {
        commit((current) => ({ ...current, edges: current.edges.filter((edge) => edge.id !== id) }))
      },
      toggleCollapsed: (id) => {
        commit((current) => ({
          ...current,
          collapsed: current.collapsed.includes(id)
            ? current.collapsed.filter((item) => item !== id)
            : [...current.collapsed, id],
        }))
      },
      addResource: (nodeId, resource) => {
        const title = resource.title.trim()
        const url = resource.url.trim()
        if (!title || !url) return
        const next: Resource = { id: uid('res'), title, url }
        commit((current) => ({
          ...current,
          nodes: current.nodes.map((node) =>
            node.id === nodeId ? { ...node, resources: [...node.resources, next] } : node,
          ),
        }))
      },
      removeResource: (nodeId, resourceId) => {
        commit((current) => ({
          ...current,
          nodes: current.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, resources: node.resources.filter((item) => item.id !== resourceId) }
              : node,
          ),
        }))
      },
      addLog: (entry) => {
        const text = entry.text.trim()
        if (!text) return
        const log: LogEntry = {
          id: uid('log'),
          createdAt: new Date().toISOString(),
          date: entry.date ?? new Date().toISOString().slice(0, 10),
          text,
          minutes: Math.max(1, Math.min(300, Math.round(entry.minutes))),
          subjectId: entry.subjectId,
          topicId: entry.topicId,
        }
        const today = new Date()
        const local = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
        log.date = local
        commit((current) => ({ ...current, logs: [log, ...current.logs] }))
        flash(`Logged · ${log.minutes} min`)
      },
      setTheme,
      dismissHint: () => {
        commit((current) => ({ ...current, settings: { ...current.settings, dismissedHint: true } }))
      },
      dismissInstall: () => {
        commit((current) => ({
          ...current,
          settings: { ...current.settings, dismissedInstall: true },
        }))
      },
      resetMap: () => {
        const fresh = createSeed()
        commit((current) => ({
          ...current,
          nodes: fresh.nodes,
          edges: fresh.edges,
          collapsed: [],
        }))
        setActiveId(null)
        setFocusId(null)
        setLink(null)
        flash('Map reset to the starting topics.')
      },
      eraseJournal: () => {
        commit((current) => ({ ...current, logs: [], events: [] }))
        flash('Journal and history cleared.')
      },
      importData: (raw) => {
        try {
          const parsed = migrate(JSON.parse(raw) as unknown)
          if (!parsed) return 'That file is not a Learning Hub backup.'
          setData(parsed)
          document.documentElement.dataset.theme = parsed.settings.theme
          void saveState(parsed)
          setActiveId(null)
          setFocusId(null)
          flash('Backup restored.')
          return null
        } catch {
          return 'Could not read that file.'
        }
      },
      toast,
      flash,
    }
  }, [
    data,
    tab,
    settingsOpen,
    activeId,
    focusId,
    query,
    statusFilter,
    subjectFilter,
    showOverlaps,
    link,
    pendingOverlap,
    toast,
    commit,
    flash,
    openNode,
  ])

  if (!value) {
    return (
      <div className="boot">
        <div className="boot-mark" aria-hidden />
        <p className="boot-title">Learning Hub</p>
        <p className="boot-sub">Opening your map</p>
      </div>
    )
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore outside provider')
  return value
}
