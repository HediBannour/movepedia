import { base } from './base'

/** Asks for the first files of a figure while the program that draws it is on its way: waiting for it takes more than a second on a slow connection. */
export function ahead(media: string, ...paths: string[]) {
  const jobs = new Map(paths.map((path) => [path, fetch(`${base}${media}/${path}`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${path}: ${r.status}`))))]))
  for (const job of jobs.values()) job.catch(() => {}) // the player says it when it needs the file
  return jobs
}
