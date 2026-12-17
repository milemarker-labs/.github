// Makes the pictures in profile/images and design/avatar.png from pictures.html.
// Run with: node design/build.mjs [piece ...]
// Needs Chrome, and the website repository (with its packages installed) in ../landing,
// or wherever WEBSITE_DIR says.
import { execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtemp, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const here = import.meta.dirname
const website = path.resolve(process.env.WEBSITE_DIR ?? path.join(here, '../../landing'))
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const sharp = createRequire(path.join(website, 'package.json'))('sharp')
const run = promisify(execFile)

const types = { '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const file = name.startsWith('/website/') ? path.join(website, name.slice(9)) : path.join(here, name)
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((ready) => server.listen(0, '127.0.0.1', ready))
const origin = `http://127.0.0.1:${server.address().port}`
const work = await mkdtemp(path.join(tmpdir(), 'profile-'))

async function shoot(piece, time, shape) {
  const png = path.join(work, `${piece}-${shape}-${time}.png`)
  await run(chrome, [
    '--headless=new', `--user-data-dir=${path.join(work, 'chrome')}`, '--hide-scrollbars', '--force-device-scale-factor=2',
    '--default-background-color=00000000', '--window-size=900,800', '--virtual-time-budget=5000',
    `--screenshot=${png}`, `${origin}/pictures.html?piece=${piece}&time=${time}&shape=${shape}`,
  ])
  // The window is larger than the picture, so cut away the transparent rest.
  return sharp(await sharp(png).trim({ background: '#00000000', threshold: 0 }).png().toBuffer())
}

const only = process.argv.slice(2)
for (const piece of ['hero', 'coach', 'expeditions', 'process', 'contact'].filter((p) => !only.length || only.includes(p))) {
  for (const shape of ['wide', 'tall']) {
    for (const time of ['day', 'night']) {
      const out = path.join(here, '../profile/images', `${piece}-${shape}-${time}.webp`)
      const { width, height, size } = await (await shoot(piece, time, shape)).webp({ quality: 86, effort: 6 }).toFile(out)
      console.log(path.basename(out), `${width}x${height}`, `${Math.round(size / 1024)} KB`)
    }
  }
}
if (!only.length || only.includes('avatar')) {
  await (await shoot('avatar', 'day', 'wide')).flatten({ background: '#2c50e6' }).png({ compressionLevel: 9 }).toFile(path.join(here, 'avatar.png'))
}
server.close()
