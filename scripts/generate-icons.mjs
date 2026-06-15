// Generates the PWA / apple-touch icons with zero dependencies.
// A navy night-sky square with a glowing moon and a few stars — on-theme,
// recognizable at small sizes. Run: node scripts/generate-icons.mjs
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '..', 'public', 'icons')
mkdirSync(outDir, { recursive: true })

// ---- tiny PNG encoder ----
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}

function encodePNG(size, pixels) {
  // pixels: Uint8Array length size*size*4 (RGBA)
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  // 10,11,12 = compression, filter, interlace = 0
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0 // filter: none
    pixels.copy
      ? pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
      : raw.set(pixels.subarray(y * size * 4, (y + 1) * size * 4), y * (size * 4 + 1) + 1)
  }
  const idat = deflateSync(raw, { level: 9 })
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

// fixed star field (relative coords + radius)
const STARS = [
  [0.18, 0.2, 1], [0.78, 0.15, 1.3], [0.62, 0.32, 0.9], [0.27, 0.7, 1.1],
  [0.86, 0.62, 1], [0.12, 0.82, 1.2], [0.7, 0.82, 0.9], [0.45, 0.12, 0.8],
]

function drawIcon(size) {
  const px = Buffer.alloc(size * size * 4)
  const cx = size * 0.62
  const cy = size * 0.42
  const moonR = size * 0.26
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // vertical gradient background (navy -> deep blue)
      const t = y / size
      let r = lerp(19, 10, t)
      let g = lerp(26, 14, t)
      let b = lerp(68, 42, t)

      // stars
      for (const [sx, sy, sr] of STARS) {
        const dx = x - sx * size
        const dy = y - sy * size
        const d = Math.sqrt(dx * dx + dy * dy)
        const rad = sr * (size / 200)
        if (d < rad) {
          r = 255; g = 255; b = 255
        }
      }

      // moon
      const dmx = x - cx
      const dmy = y - cy
      const dm = Math.sqrt(dmx * dmx + dmy * dmy)
      if (dm < moonR) {
        // soft shading
        const shade = 1 - (dm / moonR) * 0.25
        r = lerp(210, 245, shade)
        g = lerp(215, 248, shade)
        b = lerp(180, 220, shade)
        // craters (darker spots)
        const craters = [
          [cx - moonR * 0.3, cy - moonR * 0.2, moonR * 0.18],
          [cx + moonR * 0.25, cy + moonR * 0.1, moonR * 0.14],
          [cx - moonR * 0.05, cy + moonR * 0.4, moonR * 0.12],
        ]
        for (const [ccx, ccy, ccr] of craters) {
          const cd = Math.sqrt((x - ccx) ** 2 + (y - ccy) ** 2)
          if (cd < ccr) {
            r = lerp(r, 175, 0.5); g = lerp(g, 178, 0.5); b = lerp(b, 150, 0.5)
          }
        }
      } else if (dm < moonR + size * 0.03) {
        // glow halo
        const gl = 1 - (dm - moonR) / (size * 0.03)
        r = lerp(r, 230, gl * 0.4)
        g = lerp(g, 235, gl * 0.4)
        b = lerp(b, 200, gl * 0.4)
      }

      px[i] = r
      px[i + 1] = g
      px[i + 2] = b
      px[i + 3] = 255
    }
  }
  return px
}

for (const size of [512, 192, 180]) {
  const png = encodePNG(size, drawIcon(size))
  writeFileSync(join(outDir, `icon-${size}.png`), png)
  console.log(`wrote icon-${size}.png (${png.length} bytes)`)
}
