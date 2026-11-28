import type { ConfigContext, NewDocumentOptionsContext, TemplateItem, Tool } from 'sanity'

/**
 * Who sees what in the Studio.
 *
 * The restaurant edits nearly everything it might want to change itself:
 * the menus dish by dish (and their PDFs), hours and closures, the banner,
 * happenings, the home page and the other pages' words and photographs,
 * the gallery, the team, the private dining rooms, job openings, press and
 * its own details — with Live preview beside the form. What stays with the
 * site's developers, listed here by Sanity user ID: web addresses (slugs),
 * search and sharing settings, the booking and inquiry form connections,
 * the query console, and creating new menus or pages (each needs an address
 * the rest of the site links to).
 *
 * The project is on Sanity's free plan, where people can only be
 * Administrators or Viewers, so the restaurant's login is an Administrator
 * too: this list, not the role, is what tells them apart. A developer signs
 * in the same way every time (a different login method can be a different
 * user); find an ID with `pnpm exec sanity users list -p x2izrrun`.
 */
const DEVELOPERS = new Set([
  'p0nm3OtDr', // the site's developer (GitHub login)
])

type User = { id?: string } | null | undefined

export const isDeveloper = (user: User) => Boolean(user?.id && DEVELOPERS.has(user.id))

/** For a field's `hidden` or a type's `readOnly`: on for everyone but developers. */
export const developerOnly = ({ currentUser }: { currentUser: User }) => !isDeveloper(currentUser)

/** The main tool and Live preview; the query console is for developers. */
export const studioTools = (tools: Tool[], { currentUser }: ConfigContext) =>
  isDeveloper(currentUser) ? tools : tools.filter((tool) => tool.name !== 'vision')

/** What the restaurant adds and removes itself: lists that come and go. */
const LISTS = new Set(['special', 'galleryImage', 'person', 'jobPosting', 'pressItem'])

export const newDocumentOptions = (items: TemplateItem[], { currentUser }: NewDocumentOptionsContext) =>
  isDeveloper(currentUser) ? items : items.filter((item) => LISTS.has(item.templateId))

/**
 * The document actions the restaurant gets, by type (null for developers: no
 * limit here). Lists can be duplicated, unpublished and deleted; menus,
 * rooms, pages and the one-of-a-kind documents (hours, banner, home page,
 * restaurant details) are edited and published, never deleted.
 */
export function clientActions(schemaType: string, user: User): string[] | null {
  if (isDeveloper(user)) return null
  if (LISTS.has(schemaType)) return ['publish', 'discardChanges', 'restore', 'unpublish', 'duplicate', 'delete']
  return ['publish', 'discardChanges', 'restore']
}
