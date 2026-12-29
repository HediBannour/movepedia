/** Unpacks compressed files where the browser cannot do it by itself: Safari before 16.4. Follows RFC 1951 and RFC 1952. */
const LENGTH = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]
const LENGTH_BITS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]
const BACK = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577]
const BACK_BITS = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]

interface Codes { count: Uint16Array; symbols: Uint16Array }
/** From the length of each code: how many codes have that length, and the symbols in the order of their codes. */
function codes(lengths: ArrayLike<number>): Codes {
  const count = new Uint16Array(16)
  const next = new Uint16Array(16)
  const symbols = new Uint16Array(lengths.length)
  for (let i = 0; i < lengths.length; i++) count[lengths[i]]++
  count[0] = 0
  for (let n = 1; n < 16; n++) next[n] = next[n - 1] + count[n - 1]
  for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbols[next[lengths[i]]++] = i
  return { count, symbols }
}
const FIXED = [codes(Uint8Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))), codes(new Uint8Array(30).fill(5))]
const damaged = () => new Error('Damaged file')

/** limit: more than this would come from a file made to fill the memory. */
export function inflate(data: Uint8Array, limit = Infinity): Uint8Array<ArrayBuffer> {
  let [at, hold, held, size] = [0, 0, 0, 0]
  let out = new Uint8Array(Math.max(1024, data.length * 4))
  const bits = (n: number) => {
    while (held < n) {
      if (at >= data.length) throw damaged()
      hold |= data[at++] << held
      held += 8
    }
    const value = hold & ((1 << n) - 1)
    hold >>>= n
    held -= n
    return value
  }
  const symbol = ({ count, symbols }: Codes) => {
    let [code, first, index] = [0, 0, 0]
    for (let n = 1; n < 16; n++) {
      code |= bits(1)
      if (code - first < count[n]) return symbols[index + code - first]
      index += count[n]
      first = (first + count[n]) << 1
      code <<= 1
    }
    throw damaged()
  }
  const room = (n: number) => {
    if (size + n > limit) throw new Error('Too large')
    if (size + n <= out.length) return
    const more = new Uint8Array(Math.max(out.length * 2, size + n))
    more.set(out)
    out = more
  }
  const block = (words: Codes, backs: Codes) => {
    for (;;) {
      const s = symbol(words)
      if (s === 256) return
      if (s < 256) {
        room(1)
        out[size++] = s
        continue
      }
      if (s > 285) throw damaged()
      const long = LENGTH[s - 257] + bits(LENGTH_BITS[s - 257])
      const b = symbol(backs)
      if (b > 29) throw damaged()
      const from = size - BACK[b] - bits(BACK_BITS[b])
      if (from < 0) throw damaged()
      room(long)
      for (let i = 0; i < long; i++) out[size++] = out[from + i]
    }
  }
  for (let last = 0; !last; ) {
    last = bits(1)
    const kind = bits(2)
    if (kind === 0) {
      hold = held = 0
      const n = data[at] | (data[at + 1] << 8)
      if (at + 4 + n > data.length || (n ^ 0xffff) !== (data[at + 2] | (data[at + 3] << 8))) throw damaged()
      room(n)
      out.set(data.subarray(at + 4, at + 4 + n), size)
      at += 4 + n
      size += n
    } else if (kind === 1) block(FIXED[0], FIXED[1])
    else if (kind === 2) {
      const [words, backs, orders] = [bits(5) + 257, bits(5) + 1, bits(4) + 4]
      const order = new Uint8Array(19)
      for (let i = 0; i < orders; i++) order[ORDER[i]] = bits(3)
      const read = codes(order)
      const lengths = new Uint8Array(words + backs)
      for (let i = 0; i < lengths.length; ) {
        const s = symbol(read)
        if (s < 16) lengths[i++] = s
        else {
          if (s === 16 && !i) throw damaged()
          const [value, n] = s === 16 ? [lengths[i - 1], 3 + bits(2)] : [0, s === 17 ? 3 + bits(3) : 11 + bits(7)]
          if (i + n > lengths.length) throw damaged()
          lengths.fill(value, i, i + n)
          i += n
        }
      }
      block(codes(lengths.subarray(0, words)), codes(lengths.subarray(words)))
    } else throw damaged()
  }
  return out.slice(0, size)
}

/** The same for a gzip file. Its head may hold a name and remarks. */
export function ungzip(file: Uint8Array): Uint8Array<ArrayBuffer> {
  const flags = file[3]
  let at = 10
  if (flags & 4) at += 2 + (file[at] | (file[at + 1] << 8))
  for (const text of [8, 16]) if (flags & text) while (file[at++]);
  if (flags & 2) at += 2
  return inflate(file.subarray(at))
}
