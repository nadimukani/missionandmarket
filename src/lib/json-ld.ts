/**
 * JSON for a `<script type="application/ld+json">`. `<` is escaped so text
 * typed in the Studio (a dish called "</script>…") can never end the tag
 * early — what Next.js's JSON-LD guide recommends.
 */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')
