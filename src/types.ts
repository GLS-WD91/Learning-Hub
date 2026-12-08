export type Status = 'known' | 'learning' | 'next'

export type SubjectId =
  | 'math'
  | 'physics'
  | 'engineering'
  | 'mill'
  | 'trading'
  | 'options'
  | 'finance'
  | 'ham'
  | 'field'
  | 'homeschool'

export type NodeKind = 'me' | 'hub' | 'topic'

export interface Resource {
  id: string
  title: string
  url: string
}

export interface TopicNode {
  id: string
  kind: NodeKind
  subjectId: SubjectId | null
  label: string
  short: string
  status: Status
  notes: string
  resources: Resource[]
  order: number
}

export type EdgeType = 'hierarchy' | 'prerequisite' | 'overlap'

export interface Edge {
  id: string
  from: string
  to: string
  type: EdgeType
  note?: string
}

export interface LogEntry {
  id: string
  date: string
  createdAt: string
  text: string
  minutes: number
  subjectId: SubjectId | null
  topicId: string | null
}

export interface StatusEvent {
  id: string
  at: string
  topicId: string
  to: Status
}

export interface Settings {
  theme: 'dark' | 'light'
  dismissedHint: boolean
  dismissedInstall: boolean
}

export interface AppData {
  version: 1
  nodes: TopicNode[]
  edges: Edge[]
  logs: LogEntry[]
  events: StatusEvent[]
  collapsed: string[]
  settings: Settings
}

export type TabId = 'map' | 'today' | 'library' | 'progress'

export type LinkKind = 'before' | 'builds-on' | 'overlap'
