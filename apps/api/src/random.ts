/** Random texts and fingerprints. */
const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz'

/** Five bits a letter, without the letters that look alike. */
export function code(letters: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(letters)), (b) => ALPHABET[b & 31]).join('')
}
/** What a person typed, back to the letters of `code`: capitals, spaces, dashes, O for 0, I or L for 1. */
export const readCode = (typed: string) => typed.toLowerCase().replace(/[\s-]/g, '').replace(/o/g, '0').replace(/[il]/g, '1')

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')
export const fingerprint = async (text: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
export async function sign(secret: string, text: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))
}
