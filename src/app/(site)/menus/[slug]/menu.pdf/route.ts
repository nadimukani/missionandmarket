import { getMenu } from '@/sanity/queries'

/**
 * A menu's PDF, from this site's own address, as a download.
 *
 * The menu page is the menu; the designer's PDF is the printable copy. Served
 * from here rather than linked on Sanity's CDN so it can carry `noindex`:
 * Google re-reads PDFs rarely, and a stale PDF in search would compete with
 * the page itself. Cached at the edge for a minute, like the pages, so a newly
 * uploaded PDF is the one handed out within a minute of publishing.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const menu = await getMenu(slug)
  if (!menu?.pdf?.url) return new Response('Not found', { status: 404 })

  const file = await fetch(menu.pdf.url)
  if (!file.ok || !file.body) return new Response('The menu could not be fetched just now.', { status: 502 })

  const headers = new Headers({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="mission-market-${slug}-menu.pdf"`,
    'X-Robots-Tag': 'noindex',
    'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=3600',
  })
  const length = file.headers.get('content-length')
  if (length) headers.set('Content-Length', length)
  return new Response(file.body, { headers })
}
