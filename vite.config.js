 import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import zlib from 'zlib'

function criarPngEscudo(size) {
  const width = size
  const height = size
  const raw = Buffer.alloc((width * 4 + 1) * height)

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1)
    raw[rowStart] = 0
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4
      const nx = (x / width) * 2 - 1
      const ny = (y / height) * 2 - 1

      // Fundo azul escuro (#1e3a8a) e escudo azul claro (#38bdf8) no centro
      const dentroEscudo =
        Math.abs(nx) <= 0.45 * (1 - Math.max(0, ny - 0.1) * 0.85) &&
        ny >= -0.55 &&
        ny <= 0.62

      if (dentroEscudo) {
        raw[idx] = 56      // R
        raw[idx + 1] = 189 // G
        raw[idx + 2] = 248 // B
        raw[idx + 3] = 255 // A
      } else {
        raw[idx] = 30      // R
        raw[idx + 1] = 58  // G
        raw[idx + 2] = 138 // B
        raw[idx + 3] = 255 // A
      }
    }
  }

  function crc32(buf) {
    let crc = 0xffffffff
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i]
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
      }
    }
    return (crc ^ 0xffffffff) >>> 0
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const name = Buffer.from(type, 'ascii')
    const crcBuf = Buffer.alloc(4)
    crcBuf.writeUInt32BE(crc32(Buffer.concat([name, data])), 0)
    return Buffer.concat([len, name, data, crcBuf])
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const idat = zlib.deflateSync(raw)
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

function gerarIconesPwaPlugin() {
  return {
    name: 'gerar-icones-pwa',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'icon-192.png', source: criarPngEscudo(192) })
      this.emitFile({ type: 'asset', fileName: 'icon-512.png', source: criarPngEscudo(512) })
    }
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), gerarIconesPwaPlugin()],
})
