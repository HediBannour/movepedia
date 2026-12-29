/** A passkey made of software, to go through the whole ceremony without a browser. */
import { createHash, createSign, generateKeyPairSync, randomBytes } from 'node:crypto'

const b64 = (b: Uint8Array) => Buffer.from(b).toString('base64url')
const sha = (b: Uint8Array | string) => createHash('sha256').update(b).digest()
const head = (major: number, n: number) => (n < 24 ? Buffer.from([(major << 5) | n]) : n < 256 ? Buffer.from([(major << 5) | 24, n]) : Buffer.from([(major << 5) | 25, n >> 8, n & 255]))
type Cbor = number | string | Uint8Array | Map<number | string, Cbor>
function cbor(v: Cbor): Buffer {
  if (typeof v === 'number') return v >= 0 ? head(0, v) : head(1, -1 - v)
  if (typeof v === 'string') return Buffer.concat([head(3, Buffer.byteLength(v)), Buffer.from(v)])
  if (v instanceof Uint8Array) return Buffer.concat([head(2, v.length), v])
  return Buffer.concat([head(5, v.size), ...[...v].flatMap(([k, x]) => [cbor(k), cbor(x)])])
}

export class Passkey {
  private readonly keys = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  readonly id = randomBytes(16)
  private count = 0
  constructor(private readonly origin: string) {}

  private data(attested: Buffer | null) {
    this.count++
    const counter = Buffer.alloc(4)
    counter.writeUInt32BE(this.count)
    // User present, user verified, and a public key when it is new.
    return Buffer.concat([sha(new URL(this.origin).hostname), Buffer.from([attested ? 0x45 : 0x05]), counter, attested ?? Buffer.alloc(0)])
  }
  private client(type: string, challenge: string, origin = this.origin) {
    return Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }))
  }
  create(options: { challenge: string }, origin?: string) {
    const jwk = this.keys.publicKey.export({ format: 'jwk' })
    const key = cbor(new Map<number, Cbor>([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x!, 'base64url')], [-3, Buffer.from(jwk.y!, 'base64url')]]))
    const size = Buffer.from([0, this.id.length])
    const authData = this.data(Buffer.concat([Buffer.alloc(16), size, this.id, key]))
    return {
      id: b64(this.id), rawId: b64(this.id), type: 'public-key', clientExtensionResults: {}, authenticatorAttachment: 'platform',
      response: { clientDataJSON: b64(this.client('webauthn.create', options.challenge, origin)), attestationObject: b64(cbor(new Map<string, Cbor>([['fmt', 'none'], ['attStmt', new Map()], ['authData', authData]]))), transports: ['internal'] },
    }
  }
  enter(options: { challenge: string }, origin?: string) {
    const authData = this.data(null)
    const client = this.client('webauthn.get', options.challenge, origin)
    const signature = createSign('SHA256').update(Buffer.concat([authData, sha(client)])).sign(this.keys.privateKey)
    return { id: b64(this.id), rawId: b64(this.id), type: 'public-key', clientExtensionResults: {}, authenticatorAttachment: 'platform', response: { clientDataJSON: b64(client), authenticatorData: b64(authData), signature: b64(signature) } }
  }
}
