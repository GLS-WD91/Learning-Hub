import { useEffect, useState } from 'react'
import { Home } from './components/Home'
import { Library } from './components/Library'
import { MindMap } from './components/MindMap'
import { NodeSheet } from './components/NodeSheet'
import { ProgressScreen } from './components/ProgressScreen'
import { Settings } from './components/Settings'
import { TabBar } from './components/TabBar'
import { nodeMap } from './lib/selectors'
import { subscribeToUpdate } from './lib/updates'
import { useStore } from './state/store'

export default function App() {
  const store = useStore()
  const { tab, settingsOpen, link, cancelLink, pendingOverlap, commitOverlap, cancelOverlap, toast, data } = store
  const [note, setNote] = useState('')
  const [refresh, setRefresh] = useState<(() => Promise<void>) | null>(null)
  useEffect(() => subscribeToUpdate(setRefresh), [])
  const byId = nodeMap(data.nodes)
  const source = link ? byId.get(link.sourceId) : undefined
  const pendingA = pendingOverlap ? byId.get(pendingOverlap.sourceId) : undefined
  const pendingB = pendingOverlap ? byId.get(pendingOverlap.targetId) : undefined

  return (
    <div className="app">
      <div className="glow" aria-hidden />
      {settingsOpen ? (
        <Settings />
      ) : tab === 'map' ? (
        <MindMap />
      ) : tab === 'today' ? (
        <Home />
      ) : tab === 'library' ? (
        <Library />
      ) : (
        <ProgressScreen />
      )}
      {(settingsOpen || tab !== 'map') && <div className="scroll-fade" aria-hidden />}
      {refresh && (
        <button
          type="button"
          className="update-banner"
          onClick={() => {
            void refresh()
          }}
        >
          Update available, tap to refresh
        </button>
      )}
      <TabBar />
      <NodeSheet />
      {link && source && (
        <div className="link-banner glass">
          <div>
            <strong>
              {link.kind === 'before' ? 'Comes before…' : link.kind === 'builds-on' ? 'Builds on…' : 'Overlaps with…'}
            </strong>
            <span>Tap the other node. Starting from {source.short}.</span>
          </div>
          <button className="ghost" type="button" onClick={cancelLink}>
            Cancel
          </button>
        </div>
      )}
      {pendingOverlap && pendingA && pendingB && (
        <>
          <button className="scrim" aria-label="Cancel overlap" onClick={cancelOverlap} />
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Why these connect">
            <div className="sheet-handle" />
            <div className="sheet-body">
              <p className="kicker">Overlap</p>
              <h2 style={{ fontSize: 28 }}>
                {pendingA.short} · {pendingB.short}
              </h2>
              <p className="meta">One sentence on why these belong on the same line.</p>
              <textarea
                className="textarea"
                value={note}
                autoFocus
                placeholder="Same idea, different units."
                onChange={(event) => setNote(event.target.value)}
              />
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    setNote('')
                    cancelOverlap()
                  }}
                >
                  Cancel
                </button>
                <button
                  className="primary"
                  type="button"
                  disabled={!note.trim()}
                  onClick={() => {
                    commitOverlap(note)
                    setNote('')
                  }}
                >
                  Draw link
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
