/** A QR code for a short address (42 bytes at most), as an SVG: version 3, correction level M, of ISO/IEC 18004. */
const SIZE = 29, DATA = 44, CHECK = 26

export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)]
  if (bytes.length > DATA - 2) throw new Error(`Too long for this code: ${text}`)
  // The message: kind (bytes), length, content, then filling.
  const bits = [[4, 4], [bytes.length, 8], ...bytes.map((b) => [b, 8]), [0, 4]].map(([n, length]) => n.toString(2).padStart(length, '0')).join('')
  const words = bits.match(/.{8}/g).map((b) => parseInt(b, 2))
  for (let i = 0; words.length < DATA; i++) words.push(i % 2 ? 0x11 : 0xec)
  words.push(...correction(words))

  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null))
  const box = (x0, y0, width, dark) => { for (let y = -1; y <= width; y++) for (let x = -1; x <= width; x++) if (grid[y0 + y]?.[x0 + x] !== undefined) grid[y0 + y][x0 + x] = +dark(Math.max(Math.abs(x - (width - 1) / 2), Math.abs(y - (width - 1) / 2))) }
  for (const [x, y] of [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]]) box(x, y, 7, (d) => d < 2 || d === 3)
  for (let y = 20; y < 25; y++) for (let x = 20; x < 25; x++) grid[y][x] = +(Math.max(Math.abs(x - 22), Math.abs(y - 22)) !== 1)
  for (let i = 8; i < SIZE - 8; i++) grid[6][i] = grid[i][6] = +(i % 2 === 0)
  // Places of the format, written at the end.
  const format = [[], []]
  for (let i = 0; i < 15; i++) {
    format[0].push(i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8])
    format[1].push(i < 8 ? [SIZE - 1 - i, 8] : [8, SIZE - 15 + i])
  }
  for (const [x, y] of format.flat()) grid[y][x] = 0
  grid[SIZE - 8][8] = 1

  const stream = words.map((w) => w.toString(2).padStart(8, '0')).join('')
  const free = grid.map((row) => row.map((cell) => cell === null))
  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + Math.floor(x / 3)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2]
  const drawn = MASKS.map((mask, m) => {
    const g = grid.map((row) => [...row])
    let at = 0
    for (let right = SIZE - 1, up = true; right > 0; right -= 2, up = !up) {
      if (right === 6) right--
      for (let i = 0; i < SIZE; i++) for (const x of [right, right - 1]) {
        const y = up ? SIZE - 1 - i : i
        if (free[y][x]) g[y][x] = +(stream[at++] ?? 0) ^ +(mask(x, y) === 0)
      }
    }
    const code = formatOf(m)
    for (const places of format) places.forEach(([x, y], i) => (g[y][x] = (code >> i) & 1))
    return g
  })
  const best = drawn.reduce((a, b) => (penalty(b) < penalty(a) ? b : a))
  const path = best.flatMap((row, y) => row.flatMap((cell, x) => (cell ? `M${x} ${y}h1v1h-1z` : []))).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${SIZE + 8} ${SIZE + 8}" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${SIZE + 8}v${SIZE + 8}h-${SIZE + 8}z"/><path d="${path}"/></svg>`
}

/** Reed-Solomon over GF(256). */
function correction(words) {
  const power = [1]
  for (let i = 1; i < 255; i++) power.push(power[i - 1] * 2 > 255 ? (power[i - 1] * 2) ^ 0x11d : power[i - 1] * 2)
  const times = (a, b) => (a && b ? power[(power.indexOf(a) + power.indexOf(b)) % 255] : 0)
  let by = [1]
  for (let i = 0; i < CHECK; i++) by = [...by, 0].map((c, j) => c ^ times(by[j - 1] ?? 0, power[i]))
  const rest = [...words, ...Array(CHECK).fill(0)]
  for (let i = 0; i < words.length; i++) {
    const first = rest[i]
    by.forEach((c, j) => (rest[i + j] ^= times(c, first)))
  }
  return rest.slice(words.length)
}
/** Level M (00) and the mask, with their own correction. Bit 0 is the last one. */
function formatOf(mask) {
  let rest = mask << 10
  for (let i = 4; i >= 0; i--) if (rest & (1 << (i + 10))) rest ^= 0x537 << i
  return ((mask << 10) | rest) ^ 0x5412
}
/** Long runs and squares of one colour are hard to read. */
function penalty(g) {
  let n = 0
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if ([1, 2, 3, 4].every((i) => g[y][x + i] === g[y][x])) n += 3
    if ([1, 2, 3, 4].every((i) => g[y + i]?.[x] === g[y][x])) n += 3
    if (g[y][x + 1] === g[y][x] && g[y + 1]?.[x] === g[y][x] && g[y + 1]?.[x + 1] === g[y][x]) n += 3
  }
  return n
}
