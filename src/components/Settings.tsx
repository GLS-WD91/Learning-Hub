import { useRef, useState } from 'react'
import { localISODate } from '../lib/dates'
import { tap } from '../lib/haptics'
import { useStore } from '../state/store'
import { Icon } from './Icon'

export function Settings() {
  const store = useStore()
  const { data, setTheme, setSettingsOpen, resetMap, eraseJournal, importData, flash } = store
  const fileRef = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmErase, setConfirmErase] = useState(false)
  const theme = data.settings.theme

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `learning-hub-${localISODate()}.json`
    link.click()
    URL.revokeObjectURL(url)
    tap('success')
    flash('Backup downloaded.')
  }

  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" aria-label="Back" onClick={() => setSettingsOpen(false)}>
          <Icon name="back" size={18} />
        </button>
        <h1>Settings</h1>
        <span style={{ width: 42 }} />
      </header>
      <div className="screen-scroll">
        <div className="settings-stack">
          <section className="settings-card who">
            <div className="avatar" aria-hidden>
              N
            </div>
            <div>
              <strong>Nathan Phelps</strong>
              <p>Pulp & tissue · Maine · this phone only</p>
            </div>
          </section>

          <section className="settings-card">
            <p className="kicker">Appearance</p>
            <div className="segmented" role="group" aria-label="Theme">
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => {
                  tap('light')
                  setTheme('dark')
                }}
              >
                <Icon name="moon" size={16} /> Dark
              </button>
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => {
                  tap('light')
                  setTheme('light')
                }}
              >
                <Icon name="sun" size={16} /> Light
              </button>
            </div>
            <p className="fine">Dark is the default. Light is here for a sunny truck cab.</p>
          </section>

          <section className="settings-card install">
            <p className="kicker">Add to Home Screen</p>
            <h3>iPhone</h3>
            <ol>
              <li>Open this page in Safari.</li>
              <li>Tap the Share button.</li>
              <li>Tap Add to Home Screen, then Add.</li>
            </ol>
            <h3>Android</h3>
            <ol>
              <li>Open this page in Chrome.</li>
              <li>Tap the menu, or the install banner.</li>
              <li>Tap Install app.</li>
            </ol>
            <p className="fine">
              It installs with an icon and a splash screen, opens full screen, and keeps working offline. No login.
            </p>
          </section>

          <section className="settings-card">
            <p className="kicker">Backup</p>
            <p className="fine" style={{ marginTop: 0 }}>
              Everything lives in IndexedDB on this phone. Export a JSON file before you clear the browser.
            </p>
            <div className="btn-row" style={{ marginTop: 12 }}>
              <button className="ghost" type="button" onClick={exportBackup}>
                <Icon name="download" size={16} /> Export
              </button>
              <button className="ghost" type="button" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={16} /> Import
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (!file) return
                const text = await file.text()
                const error = importData(text)
                setImportError(error ?? '')
                if (!error) tap('success')
              }}
            />
            {importError && <p className="form-error">{importError}</p>}
          </section>

          <section className="settings-card">
            <p className="kicker">Map</p>
            <p className="fine" style={{ marginTop: 0 }}>
              Reset restores the starting topics, statuses, and overlap notes. Your journal stays unless you erase it.
            </p>
            {!confirmReset ? (
              <button className="danger-btn" style={{ marginTop: 12 }} type="button" onClick={() => setConfirmReset(true)}>
                Reset to the starting map
              </button>
            ) : (
              <div className="confirm">
                <p>Replace your topics and links with the original map?</p>
                <div className="btn-row">
                  <button className="ghost" type="button" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </button>
                  <button
                    className="danger-btn"
                    type="button"
                    onClick={() => {
                      tap('medium')
                      resetMap()
                      setConfirmReset(false)
                    }}
                  >
                    Reset map
                  </button>
                </div>
              </div>
            )}
            {!confirmErase ? (
              <button className="ghost" style={{ width: '100%', marginTop: 8 }} type="button" onClick={() => setConfirmErase(true)}>
                Erase journal & history
              </button>
            ) : (
              <div className="confirm">
                <p>Delete every logged session and status change? The map stays.</p>
                <div className="btn-row">
                  <button className="ghost" type="button" onClick={() => setConfirmErase(false)}>
                    Cancel
                  </button>
                  <button
                    className="danger-btn"
                    type="button"
                    onClick={() => {
                      tap('medium')
                      eraseJournal()
                      setConfirmErase(false)
                    }}
                  >
                    Erase
                  </button>
                </div>
              </div>
            )}
          </section>

          <p className="fine" style={{ textAlign: 'center', padding: '8px 12px 20px' }}>
            Statuses shipped as a first guess. The overlaps are the point: derivatives with flow and with the Greeks, the dryer with heat, profile with statistics, ballistics with projectile motion.
          </p>
        </div>
      </div>
    </div>
  )
}
