import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const single = path.join(root, 'dist-single', 'index.html')
const outDir = process.env.ARTIFACTS_DIR || '/opt/cursor/artifacts'
const zipPath = path.join(outDir, 'learning-hub-dist.zip')
const htmlPath = path.join(outDir, 'learning-hub-standalone.html')

execFileSync('zip', ['-qr', '-X', zipPath, '.'], { cwd: dist })

const favicon = readFileSync(path.join(dist, 'favicon-32.png')).toString('base64')
let html = readFileSync(single, 'utf8')
html = html.replace(/<link\b[^>]*href="(?!data:)[^"]*"[^>]*>\s*/g, '')
html = html.replace(
  '<title>',
  `<link rel="icon" href="data:image/png;base64,${favicon}" />\n    <title>`,
)
writeFileSync(htmlPath, html)
console.log(zipPath)
console.log(htmlPath, html.length)
