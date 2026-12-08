import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outfit = path.join(root, 'node_modules/@fontsource/outfit/files/outfit-latin-600-normal.woff2')
const fraunces = path.join(root, 'node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff2')

const colors = ['#9aa1ff', '#5ad8e0', '#f0a45c', '#7dcb86', '#49d7a0', '#e8c56e', '#7eb0ff', '#c99bff', '#ee8b5e', '#f3a9c2']

function mark({ maskable }) {
  const dots = colors
    .map((color, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / colors.length
      const r = maskable ? 132 : 156
      const x = 256 + Math.cos(angle) * r
      const y = 256 + Math.sin(angle) * r
      return `<line x1="256" y1="256" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e3a15a" stroke-opacity="0.45" stroke-width="4"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${maskable ? 16 : 18}" fill="${color}"/>`
    })
    .join('')
  const bg = maskable
    ? `<rect width="512" height="512" fill="#100e0c"/>`
    : `<rect width="512" height="512" rx="112" fill="#17140f"/>`
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${bg}
  <circle cx="256" cy="256" r="${maskable ? 168 : 196}" fill="none" stroke="#e3a15a" stroke-opacity="0.28" stroke-width="6"/>
  ${dots}
  <circle cx="256" cy="256" r="${maskable ? 40 : 48}" fill="#e3a15a"/>
  <circle cx="256" cy="256" r="${maskable ? 14 : 16}" fill="#2a1607"/>
</svg>`
}

function page(svg) {
  return `<!doctype html><html><head><style>html,body{margin:0;background:#100e0c}svg{display:block;width:100vw;height:100vh}</style></head><body>${svg}</body></html>`
}

function splash(width, height, iconSrc) {
  const icon = Math.round(Math.min(width, height) * 0.22)
  return `<!doctype html><html><head><style>
    @font-face { font-family: Fraunces; src: url('${fraunces}'); font-weight: 500; }
    @font-face { font-family: Outfit; src: url('${outfit}'); font-weight: 600; }
    html,body{margin:0;height:100%;background:#100e0c;color:#f4efe6}
    body{display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:Outfit,sans-serif}
    img{width:${icon}px;height:${icon}px;border-radius:${Math.round(icon * 0.22)}px}
    h1{font-family:Fraunces,serif;font-weight:500;font-size:${Math.round(icon * 0.34)}px;margin:28px 0 0;letter-spacing:-0.03em}
    p{margin:10px 0 0;letter-spacing:0.22em;text-transform:uppercase;color:#b1a89c;font-size:${Math.round(icon * 0.11)}px}
  </style></head><body>
    <img src="${iconSrc}" />
    <h1>Learning Hub</h1>
    <p>Nathan Phelps</p>
  </body></html>`
}

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const pageRef = await browser.newPage({ deviceScaleFactor: 1 })

await mkdir(path.join(root, 'public/icons'), { recursive: true })
await mkdir(path.join(root, 'public/splash'), { recursive: true })

async function shoot(html, file, width, height) {
  await pageRef.setViewportSize({ width, height })
  await pageRef.setContent(html, { waitUntil: 'load' })
  await pageRef.screenshot({ path: file, omitBackground: false })
  console.log(file)
}

await shoot(page(mark({ maskable: false })), path.join(root, 'public/icons/icon-512.png'), 512, 512)
await shoot(page(mark({ maskable: false })), path.join(root, 'public/icons/icon-192.png'), 192, 192)
await shoot(page(mark({ maskable: false })), path.join(root, 'public/icons/apple-touch-icon.png'), 180, 180)
await shoot(page(mark({ maskable: false })), path.join(root, 'public/favicon-32.png'), 32, 32)
await shoot(page(mark({ maskable: true })), path.join(root, 'public/icons/icon-maskable-512.png'), 512, 512)

const iconB64 = (await readFile(path.join(root, 'public/icons/icon-512.png'))).toString('base64')
const iconSrc = `data:image/png;base64,${iconB64}`
const splashes = [
  [1320, 2868],
  [1206, 2622],
  [1290, 2796],
  [1179, 2556],
  [1170, 2532],
  [1284, 2778],
  [1125, 2436],
  [1242, 2688],
  [828, 1792],
  [750, 1334],
]
for (const [w, h] of splashes) {
  await shoot(splash(w, h, iconSrc), path.join(root, 'public/splash', `${w}x${h}.png`), w, h)
}

await browser.close()
