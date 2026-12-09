import type { Metadata } from 'next'
import { PortableText, stegaClean } from 'next-sanity'

import { BreadcrumbsJsonLd } from '@/components/breadcrumbs-json-ld'
import { PortableBody } from '@/components/portable-body'
import { Emphasis, Label, NewTabNote, Ornament } from '@/components/ui'
import { linkPreview } from '@/lib/metadata'
import { getJobs, getPage } from '@/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('careers')
  return stegaClean({
    title: page?.seo?.title ?? 'Careers',
    description:
      page?.seo?.description ??
      'Front-of-house and back-of-house positions at Mission + Market in Buckhead, Atlanta.',
    alternates: { canonical: '/careers' },
    openGraph: await linkPreview('/careers'),
  })
}

export default async function CareersPage() {
  const [page, jobs] = await Promise.all([getPage('careers'), getJobs()])
  const roles = page?.roles?.filter(Boolean) ?? []
  // Somewhere to apply: the openings, or else the "how to apply" text. With
  // neither, nothing stands in for it: the roles list is one centred column.
  const apply = jobs.length > 0 || Boolean(page?.howToApply)
  const sideBySide = roles.length > 0 && apply

  return (
    <>
      <section className="page pt-20 pb-16 text-center sm:pt-28">
        <Ornament className="h-10 text-bronze" />
        <Label className="mt-8 text-bronze">Careers</Label>
        <h1 className="mt-6 font-display text-hero font-light">
          <Emphasis text={page?.heading ?? 'Join the *Team*'} />
        </h1>
        <p className="mx-auto mt-8 max-w-xl text-lead text-ink-soft">
          {page?.intro ??
            'Mission + Market is always looking for qualified restaurant professionals for front-of-house and back-of-house positions.'}
        </p>
      </section>

      {/* With no roles and nowhere to apply, the section would be empty space. */}
      {roles.length > 0 || apply ? (
        <section className="page pb-(--section)">
          <div className={`mx-auto grid gap-16 ${sideBySide ? 'max-w-5xl lg:grid-cols-2' : 'max-w-xl'}`}>
            {roles.length ? (
              <div className={sideBySide ? 'text-center lg:text-left' : 'text-center'}>
                <Label className="text-bronze">We hire for</Label>
                <ul className="mt-6 border-t border-ink/10">
                  {roles.map((r, i) => (
                    <li key={`${r}-${i}`} className="border-b border-ink/10 py-5 font-display text-subtitle">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {apply ? (
              <div>
                {jobs.length ? (
                  <>
                    <Label className="text-bronze">Open now</Label>
                    <ul className="mt-6 grid gap-10">
                      {jobs.map((j) => (
                        <li key={j._id} className="border-t border-ink/10 pt-6">
                          <p className="font-display text-title font-light">{j.title}</p>
                          <p className="label mt-2 text-stone">{[j.department, j.employmentType].filter(Boolean).join(' · ')}</p>
                          {j.description ? (
                            <div className="mt-4 grid gap-4 text-ink-soft">
                              <PortableText value={j.description} components={PortableBody} />
                            </div>
                          ) : null}
                          {j.applyUrl ? (
                            <a className="btn btn-solid mt-6" href={j.applyUrl} target="_blank" rel="noopener noreferrer">
                              Apply
                              <NewTabNote />
                            </a>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <div className="bg-cream px-8 py-14 text-center">
                    <Label className="text-bronze">How to apply</Label>
                    <p className="mt-5 whitespace-pre-line text-lead text-ink-soft">{page?.howToApply}</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      <BreadcrumbsJsonLd trail={[{ name: 'Careers', path: '/careers' }]} />
    </>
  )
}
