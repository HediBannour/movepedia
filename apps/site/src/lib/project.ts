/** What only the people who publish Movepedia can fill in. `node tools/ready.mjs` refuses to publish while one of them is missing. */
interface Project {
  /** Address of the public repository. */
  repository: string | null
  /** An e-mail address for questions about personal data and for legal requests. */
  contact: string | null
  /** The name of the publisher, or null to stay anonymous, as French law allows for a person who earns nothing from the site. */
  publisher: string | null
  /** Where people can give money, on the page of an organisation that keeps the accounts. null: no money is accepted, and the page says so. See docs/DONATIONS.md. */
  donations: string | null
}
/** A link to write to an address. Cloudflare replaces the addresses it finds in the pages of the domain with a script of its own, except between these two comments. */
export const mail = (address: string) => `<!--email_off--><a href="mailto:${address}">${address}</a><!--/email_off-->`
export const project: Project = { repository: 'https://github.com/HediBannour/movepedia', contact: 'hello@sillageresearch.com', publisher: null, donations: null }
