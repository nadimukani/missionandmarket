/**
 * Puts the words each page showed in the code into its Studio document, so
 * they can be edited (Studio → Pages). Run once.
 *   pnpm page-text [--dry-run]
 * Backs up the dataset first. Only fills fields that are empty — it creates
 * missing page documents and never overwrites an edit, so re-running is safe.
 */
import { createClient } from '@sanity/client'
import { writeFileSync } from 'node:fs'

const DRY = process.argv.includes('--dry-run')
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN
if (!projectId || !dataset || !token) throw new Error('Missing Sanity env vars')
const client = createClient({ projectId, dataset, token, apiVersion: '2026-07-22', useCdn: false, perspective: 'raw' })

type Fields = Record<string, unknown>

/** The photograph a page took from a gallery entry, as its own image. */
async function galleryPhoto(id: string): Promise<Fields> {
  const g = await client.fetch<{ alt?: string; image?: Fields } | null>(`*[_id == $id][0]{ alt, image }`, { id })
  if (!g?.image) throw new Error(`Missing gallery photo ${id}`)
  return { ...g.image, _type: 'image', ...(g.alt ? { alt: g.alt } : {}) }
}

const DIRECTIONS = [
  [
    'From Hartsfield-Jackson International Airport',
    'Take I-85 N to GA-400 N, Exit 2, 141 Connector (Lenox Road). Merge onto 141 Connector NE (Lenox Road). Turn into Alliance Center — the restaurant is on your right.',
  ],
  [
    'From Cumberland / Vinings',
    'Take I-285 E to GA-400 S, Exit 2, 141 Connector (Lenox Road). Merge onto 141 Connector NE (Lenox Road). Turn into Alliance Center — the restaurant is on your right.',
  ],
  [
    'From Sandy Springs, Roswell + Alpharetta',
    'Take GA-400 S, Exit 2, 141 Connector (Lenox Road). Merge onto 141 Connector NE (Lenox Road). Turn into Alliance Center — the restaurant is on your right.',
  ],
].map(([from, route], i) => ({ _key: `direction-${i + 1}`, _type: 'direction', from, route }))

async function main() {
  const pages: [slug: string, title: string, fields: Fields][] = [
    [
      'about',
      'About Mission + Market',
      {
        heading: 'Flavor + *Fusion*',
        roomHeading: 'Light, trees + *teal velvet*',
        kitchenText: 'Modern American cooking with California and Pacific influences, built around locally sourced ingredients.',
        awardLine: 'OpenTable *Diners’ Choice* 2024',
      },
    ],
    [
      'private-events',
      'Private Dining',
      {
        heading: 'Private Dining',
        inquiryHeading: 'Tell us about *your event*',
        inquiryText: 'The date, the number of guests and the occasion are all we need to begin.',
      },
    ],
    [
      'visit',
      'Visit',
      {
        heading: 'Find us in *Buckhead*',
        heroImage: await galleryPhoto('gallery-mm-reel-guests'),
        eventsText: 'Planning a party or a group dinner?',
        directions: DIRECTIONS,
      },
    ],
    [
      'happenings',
      'Happenings',
      {
        heading: 'What’s *On*',
        intro: 'Every week at Mission + Market — and what’s coming up this season.',
        heroImage: await galleryPhoto('gallery-mm-0925-24-cocktail-lineup-room'),
      },
    ],
    [
      'holiday-parties',
      'Holiday Parties',
      {
        roomsHeading: 'A private room, the patio or *the whole restaurant*',
        inquiryHeading: 'Reserve your *date*',
        inquiryText: 'Send the date, the number of guests and the occasion, and we’ll be in touch.',
      },
    ],
    [
      'careers',
      'Careers',
      {
        heading: 'Join the *Team*',
        intro: 'Mission + Market is always looking for qualified restaurant professionals for front-of-house and back-of-house positions.',
        roles: ['Host', 'Server', 'Bartender', 'Line Cook + Food Prep', 'Dish', 'Manager'],
      },
    ],
    ['gallery', 'Gallery', { heading: 'The food, the bar + *the room*' }],
    [
      'reservations',
      'Reservations',
      {
        heading: 'Reserve a *Table*',
        intro: 'Choose your party, date and time — we’ll take you to OpenTable with everything filled in.',
        heroImage: await galleryPhoto('gallery-mm-reel-booths'),
        largeGroupsText: 'Private rooms, the patio and full buyouts.',
      },
    ],
    [
      'menus',
      'Menus',
      {
        heading: 'The *Menus*',
        intro: 'Modern American cooking with California and Pacific influences — at lunch, at the bar and at dinner.',
      },
    ],
  ]

  const existing = await client.fetch<{ _id: string }[]>(
    `*[_id in $ids || _id in $drafts]`,
    {
      ids: [...pages.map(([slug]) => `page-${slug}`), 'homePage'],
      drafts: [...pages.map(([slug]) => `drafts.page-${slug}`), 'drafts.homePage'],
    },
  )
  const byId = new Map(existing.map((d) => [d._id, d as Fields]))
  const missing = (id: string, fields: Fields) => Object.keys(fields).filter((k) => byId.get(id)?.[k] === undefined)

  for (const [slug, , fields] of pages) {
    const id = `page-${slug}`
    console.log(`${id}: ${byId.has(id) ? '' : 'new document; '}fill ${missing(id, fields).join(', ') || 'nothing'}`)
  }
  console.log(`homePage: fill ${missing('homePage', { happeningsHeading: '' }).join(', ') || 'nothing'}`)
  if (DRY) return console.log('dry run: nothing written')

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 13)
  const exported = await fetch(`https://${projectId}.api.sanity.io/v2021-06-07/data/export/${dataset}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!exported.ok) throw new Error(`Backup failed: ${exported.status}`)
  writeFileSync(`backups/sanity-production-${stamp}.ndjson`, Buffer.from(await exported.arrayBuffer()))
  console.log(`backup: backups/sanity-production-${stamp}.ndjson`)

  const tx = client.transaction()
  for (const [slug, title, fields] of pages) {
    const id = `page-${slug}`
    tx.createIfNotExists({ _id: id, _type: 'page', title, slug: { _type: 'slug', current: slug } })
    tx.patch(id, (p) => p.setIfMissing(fields))
    if (byId.has(`drafts.${id}`)) tx.patch(`drafts.${id}`, (p) => p.setIfMissing(fields))
  }
  const home = { happeningsHeading: 'Every week at Mission + Market' }
  tx.patch('homePage', (p) => p.setIfMissing(home))
  if (byId.has('drafts.homePage')) tx.patch('drafts.homePage', (p) => p.setIfMissing(home))
  const result = await tx.commit()
  console.log(`written: ${result.results.length} operations`)
}

await main()
