/** Zod without code made at run time: the security policy of the site forbids it, and browsers report every attempt. Everything that can reach a page takes it from here. */
import { z } from 'zod'

z.config({ jitless: true })
export { z }
