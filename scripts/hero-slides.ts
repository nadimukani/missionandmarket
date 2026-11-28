/**
 * Fills the home opening slideshow: the room (the current opening
 * photograph), the food and the cocktails. Run once.
 *   pnpm hero-slides [--dry-run]
 * Backs up the dataset first; does nothing if the slideshow already has
 * photographs.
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

/** An uploaded photograph by file name, with the point that must stay in view. */
async function image(file: string, x: number, y: number): Promise<Fields> {
  const id = await client.fetch<string | null>(`*[_type == "sanity.imageAsset" && originalFilename == $f][0]._id`, { f: file })
  if (!id) throw new Error(`Missing asset ${file}`)
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: id },
    hotspot: { _type: 'sanity.imageHotspot', x, y, width: 0.5, height: 0.5 },
    crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0 },
  }
}

async function main() {
  const home = await client.fetch<{ heroSlides?: unknown[]; heroImage?: Fields; heroImageTall?: Fields } | null>(
    `*[_id == "homePage"][0]{ heroSlides, heroImage, heroImageTall }`,
  )
  if (!home?.heroImage) throw new Error('Home Page has no opening photograph')
  if (home.heroSlides?.length) return console.log(`slideshow already has ${home.heroSlides.length} photographs: nothing to do`)

  const slides = [
    { photo: home.heroImage, tall: home.heroImageTall },
    { photo: await image('mm-0925-06-crab-cakes-wide.jpg', 0.45, 0.48), tall: await image('mm-0925-07-coupe-crab-cakes.jpg', 0.55, 0.55) },
    { photo: await image('mm-0925-21-cocktail-lineup-wide.jpg', 0.5, 0.55), tall: await image('mm-0925-26-cocktails-close.jpg', 0.45, 0.6) },
  ].map((s, i) => ({ _key: `slide-${i + 1}`, _type: 'heroSlide', photo: s.photo, ...(s.tall ? { tall: s.tall } : {}) }))

  console.log(`slides: ${slides.length} (room, food, cocktails)`)
  if (DRY) return console.log('dry run: nothing written')

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 13)
  const exported = await fetch(`https://${projectId}.api.sanity.io/v2021-06-07/data/export/${dataset}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!exported.ok) throw new Error(`Backup failed: ${exported.status}`)
  writeFileSync(`backups/sanity-production-${stamp}.ndjson`, Buffer.from(await exported.arrayBuffer()))
  console.log(`backup: backups/sanity-production-${stamp}.ndjson`)

  const tx = client.transaction()
  tx.patch('homePage', (p) => p.setIfMissing({ heroSlides: slides }))
  if (await client.fetch(`defined(*[_id == "drafts.homePage"][0]._id)`)) {
    tx.patch('drafts.homePage', (p) => p.setIfMissing({ heroSlides: slides }))
  }
  const result = await tx.commit()
  console.log(`written: ${result.results.length} operation(s)`)
}

await main()
