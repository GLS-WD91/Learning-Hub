import type { SubjectId } from '../types'

export interface Subject {
  id: SubjectId
  name: string
  mapLabel: string
  icon: string
  color: string
  colorLight: string
  blurb: string
}

export const SUBJECTS: Subject[] = [
  {
    id: 'math',
    name: 'Math',
    mapLabel: 'Math',
    icon: 'math',
    color: '#9aa1ff',
    colorLight: '#3d46c4',
    blurb: 'From zero toward a bachelor’s track. Calculus, statistics, and the algebra underneath them.',
  },
  {
    id: 'physics',
    name: 'Physics',
    mapLabel: 'Physics',
    icon: 'physics',
    color: '#5ad8e0',
    colorLight: '#0e7f8c',
    blurb: 'The mill, a bullet, and an antenna are all physics once the units are honest.',
  },
  {
    id: 'engineering',
    name: 'Engineering',
    mapLabel: 'Engineer',
    icon: 'engineering',
    color: '#f0a45c',
    colorLight: '#b56512',
    blurb: 'Computation in the service of the process: sheets, Python, and control.',
  },
  {
    id: 'mill',
    name: 'Mill / Foreman',
    mapLabel: 'Mill',
    icon: 'mill',
    color: '#7dcb86',
    colorLight: '#1d7a38',
    blurb: 'Chip handling, the kraft loop, and the dryer. The job you are training to run.',
  },
  {
    id: 'trading',
    name: 'Trading & Markets',
    mapLabel: 'Markets',
    icon: 'trading',
    color: '#49d7a0',
    colorLight: '#0d7a45',
    blurb: 'VWAP, profile, and the tape. Paper first. Size second.',
  },
  {
    id: 'options',
    name: 'Options',
    mapLabel: 'Options',
    icon: 'options',
    color: '#e8c56e',
    colorLight: '#8a6410',
    blurb: 'Level 1 and 2, then the Greeks. Delta is a slope. Treat it like one.',
  },
  {
    id: 'finance',
    name: 'Finance & Economics',
    mapLabel: 'Finance',
    icon: 'finance',
    color: '#7eb0ff',
    colorLight: '#1d5bbf',
    blurb: 'Compounding, expectancy, and enough economics to know what a rate is doing.',
  },
  {
    id: 'ham',
    name: 'Ham Radio & Emcomm',
    mapLabel: 'Radio',
    icon: 'ham',
    color: '#c99bff',
    colorLight: '#7a3ec4',
    blurb: 'The license, the antenna, and a net that still works when the phones don’t.',
  },
  {
    id: 'field',
    name: 'Field & Firearms',
    mapLabel: 'Field',
    icon: 'field',
    color: '#ee8b5e',
    colorLight: '#b44e22',
    blurb: 'Safety, the pistol, the rifle, and the Maine seasons.',
  },
  {
    id: 'homeschool',
    name: 'Homeschool',
    mapLabel: 'School',
    icon: 'homeschool',
    color: '#f3a9c2',
    colorLight: '#b44b74',
    blurb: 'A calm day with the kids, and explanations simple enough to be true.',
  },
]

export function subjectById(id: string | null | undefined): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id)
}

export function subjectColor(id: string | null | undefined, theme: 'dark' | 'light'): string {
  const subject = subjectById(id)
  if (!subject) return theme === 'light' ? '#8a6410' : '#e3a15a'
  return theme === 'light' ? subject.colorLight : subject.color
}
