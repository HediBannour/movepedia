/** Totals for each day: pages seen and errors met. Nothing says who, and nothing is stored on the device. */
import { clear } from '@movepedia/data/proposal'
import { Hono } from 'hono'
import { z } from 'zod'
import { today, type App } from './env'
import { allowance, counts, readJson } from './limits'

const page = z.string().regex(/^\/[a-z]{2,3}\/[a-z0-9/-]{0,120}$/)
/** The pages send one visit out of twenty, so that counting stays small. The same number is in apps/site/src/lib/page.ts. */
export const SAMPLE = 20
/** Visits written in a day, each one standing for SAMPLE of them, and errors. Past that the totals stop until tomorrow, and nothing else does. */
export const VISITS = 1500
export const FAULTS = 200

export const count = new Hono<App>()
  .post('/count', counts, async (c) => {
    const body = z.strictObject({ page }).safeParse(await readJson(c, 300))
    // Only pages that exist: invented addresses would fill the table.
    if (body.success && (await c.env.ASSETS.fetch(new URL(body.data.page, c.env.ORIGIN), { method: 'HEAD' })).ok && (await allowance(c, 'visit', VISITS)))
      await c.env.DB.prepare('INSERT INTO visits (day, page, count) VALUES (?1, ?2, ?3) ON CONFLICT (day, page) DO UPDATE SET count = count + ?3').bind(today(), body.data.page, SAMPLE).run()
    return c.body(null, 204)
  })
  .post('/fault', counts, async (c) => {
    const body = z.strictObject({ page, message: z.string().max(400) }).safeParse(await readJson(c, 1000))
    if (body.success && (await allowance(c, 'fault', FAULTS))) {
      // Addresses and long numbers could say something about a person.
      const message = clear(body.data.message).replace(/https?:\/\/\S+/g, (u) => u.split(/[?#]/)[0]).replace(/\S+@\S+/g, '…').replace(/\d{6,}/g, '…').slice(0, 200)
      await c.env.DB.prepare('INSERT INTO faults (day, message, page, count) VALUES (?, ?, ?, 1) ON CONFLICT (day, message, page) DO UPDATE SET count = count + 1').bind(today(), message, body.data.page).run()
    }
    return c.body(null, 204)
  })
