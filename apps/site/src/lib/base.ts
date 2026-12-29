import type { Language } from '@movepedia/data/schema'

/** Where the site lives: the root of a domain, or a folder on a copy. */
export const base = import.meta.env.BASE_URL.replace(/\/$/, '')
export const link = (language: Language, path: string) => `${base}/${language}${path}`
/** A copy made only of files says so when it is built, and then never calls a server. */
export const served = import.meta.env.PUBLIC_SERVER !== 'none'
