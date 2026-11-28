// @sanity/icons v5 ships one module per icon; the barrel only exposes a
// lazy lookup table, so named imports from the root no longer resolve.
import { BellIcon } from '@sanity/icons/Bell'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { CaseIcon } from '@sanity/icons/Case'
import { ClockIcon } from '@sanity/icons/Clock'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { HomeIcon } from '@sanity/icons/Home'
import { ImagesIcon } from '@sanity/icons/Images'
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline'
import { MenuIcon } from '@sanity/icons/Menu'
import { PresentationIcon } from '@sanity/icons/Presentation'
import { StarIcon } from '@sanity/icons/Star'
import { UsersIcon } from '@sanity/icons/Users'
import type { StructureBuilder, StructureResolver } from 'sanity/structure'


/** Documents that must only ever have one instance. */
const SINGLETONS = ['siteSettings', 'homePage', 'announcement', 'hours'] as const

export const singletonTypes = new Set<string>(SINGLETONS)

/** The site's pages with editable words (the Home Page has its own document). */
const PAGES: [slug: string, title: string][] = [
  ['menus', 'Menus'],
  ['private-events', 'Private Dining'],
  ['holiday-parties', 'Holiday Parties'],
  ['happenings', 'Happenings'],
  ['about', 'About'],
  ['visit', 'Visit'],
  ['reservations', 'Reservations'],
  ['gallery', 'Gallery'],
  ['careers', 'Careers'],
]

/** One list for everyone; what each person can change in it is set in access.ts
 *  and on the fields themselves. */
export const structure: StructureResolver = (S) => everything(S)

/**
 * Ordered by how often a manager reaches for each thing. The edits the
 * restaurant asked to own — closures and hours, the menus, what's on — sit at
 * the top; the things set once and rarely touched sit below the line.
 */
const everything = (S: StructureBuilder) =>
  S.list()
    .title('Mission + Market')
    .items([
      S.listItem()
        .title('Announcement Banner')
        .icon(BellIcon)
        .child(
          S.document()
            .schemaType('announcement')
            .documentId('announcement')
            .title('Announcement Banner'),
        ),
      S.listItem()
        .title('Hours & Closures')
        .icon(ClockIcon)
        .child(S.document().schemaType('hours').documentId('hours').title('Hours & Closures')),
      S.documentTypeListItem('menu').title('Menus').icon(MenuIcon),
      S.documentTypeListItem('special').title('Happenings').icon(CalendarIcon),
      S.documentTypeListItem('space').title('Private Dining Rooms').icon(PresentationIcon),

      S.divider(),

      S.listItem()
        .title('Restaurant Info')
        .icon(InfoOutlineIcon)
        .child(
          S.document().schemaType('siteSettings').documentId('siteSettings').title('Restaurant Info'),
        ),
      S.listItem()
        .title('Home Page')
        .icon(HomeIcon)
        .child(S.document().schemaType('homePage').documentId('homePage').title('Home Page')),
      S.documentTypeListItem('galleryImage').title('Photo Gallery').icon(ImagesIcon),
      S.documentTypeListItem('person').title('Team').icon(UsersIcon),
      // One document per page of the site, in the order of the site's menu.
      S.listItem()
        .title('Pages')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Pages')
            .items(
              PAGES.map(([slug, title]) =>
                S.listItem()
                  .id(`page-${slug}`)
                  .title(title)
                  .icon(DocumentsIcon)
                  .child(S.document().schemaType('page').documentId(`page-${slug}`).title(title)),
              ),
            ),
        ),
      S.documentTypeListItem('jobPosting').title('Job Openings').icon(CaseIcon),
      S.documentTypeListItem('pressItem').title('Press').icon(StarIcon),
    ])
