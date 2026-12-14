# PICKUP — Mission + Market

_Updated: 2026-12-14 (#13, #14)_

## Start here
1. Read this file, then `docs/LAUNCH-CHECKLIST.md` (the domain move) and,
   for design and content decisions, `docs/REDESIGN-FALL-2026.md`.
2. `git status` and `git log -3` first — another Claude session has worked in
   this folder before (see State).
3. Working files that aren't in git are in `local/` (see `local/README.md`),
   including the checks run against production (`local/tools/`).

## Next up
From the client call of 23 Nov 2026 (client direction), one step at a time,
each confirmed before it's built and before it's pushed:
1. **The photographer's slideshow picks**: drop them into Home Page →
   Opening slideshow. The logo, its line and the buttons sit centred over
   each photo, so the middle has to stay quiet.
   - **Landscape:** at least 3456 px wide. Put the dish or drinks in the left
     or right third, and keep the middle third mid-to-dark.
   - **Portrait:** at least 1700 × 2550 px, with the subject in the top
     quarter.
   - **Either way:** no white plates or windows behind the type, and evening
     light.

   Today's crab-cake and cocktail photos sit under the logo on laptops.
2. **Closures:** Saturday 12 Dec (a private buyout) is entered in Hours &
   Closures (1 Dec) as "Private event", closed all day; its banner starts
   5 Dec. Enter the rest of the December list when it arrives.
3. Then: the restaurant's Studio guide, current menus (the happy-hour drink
   menu is missing; its food is changing), Christmas Eve and New Year's Eve
   menus.

## Where we left off
The fall 2026 redesign is **live** on production
(`https://missionandmarket.vercel.app`, Vercel project `missionandmarket`,
auto-deploys `master`); missionandmarketatl.com still serves the old
WordPress site. On `master`:
- **Menus are text again** (client direction, Nov 2026): each menu page is
  the designed menu, edited dish by dish in the Studio, then the designer's
  PDF as a download from `/menus/<slug>/menu.pdf` (`noindex`); Drinks and
  Dessert are pages of their own (a menu shows once it has dishes or a PDF)
  — `docs/REDESIGN-FALL-2026.md` → "Menus as text again — Nov 2026". The
  dishes matched the PDFs on 28 Nov (the text keeps corrected spellings);
  the Happy Hour PDF dates from July.
- **Security updates** (Next 16.4.5 since Nov 2026; Sanity 6.28.2 since
  14 Dec 2026). Fonts are served from the site, and the Studio renders in
  the browser only.
  - **The Dependabot alerts of Dec 2026** were fixed by updating Sanity
    within version 6 and pinning patched packages in `pnpm-workspace.yaml`
    (overrides). The public site was checked unchanged: the same HTML, CSS
    and pixels.
  - **Still open:** `pnpm audit` is clean except tar 7 inside the Sanity
    CLI's "skills" helper. Its fix, skills 1.11, came out on 14 Dec 2026 and
    is within pnpm's one-day release-age wait.
  - **Once that passes** (after 15 Dec 05:33 UTC), add
    `'skills@>=1 <1.11.0': ^1.11.0` to the overrides, `pnpm install`, and
    check `pnpm audit`.
- **The Studio:** the restaurant edits nearly everything itself, with Live
  preview; the developers listed by Sanity user ID in `src/sanity/access.ts`
  (the developer signs in with GitHub) also get web addresses, search and
  sharing settings, the booking and inquiry form connections, the query
  console, and creating menus or pages. Sanity stays on the free plan, where
  people can only be Administrators or Viewers, so the list, not the role,
  tells them apart.
- **Every page's words are editable** (client direction, Nov 2026): Studio →
  Pages has one document per page (Menus, Private Dining, Holiday Parties,
  Happenings, About, Visit, Reservations, Gallery, Careers), each showing
  only its own fields — headings, intro lines, top photograph, Visit's
  driving directions, careers roles and "how to apply", the award line, the
  inquiry copy; the home page gained a Happenings heading. Empty headings
  and lines fall back to the standard wording in the code; the award line,
  directions and role list disappear when emptied. Filled with the wording
  already on the site by `pnpm page-text` (backs up first, fills only empty
  fields).
- **Colour** (client direction, Nov 2026): warm black, the booth teal and
  brass/gold replace the olive (`src/app/globals.css` tokens; icons
  recoloured to match; `node scripts/contrast.mjs`).
- **Menu layout** (Nov 2026): dishes centred under their section titles in
  two balanced columns (one on phones); hours wrap by phrase
  (`src/components/hours-text.tsx`).
- **Reading sizes** (Nov 2026): body 18px regular, other sentence-case text
  14px or more, capitals 13px (button labels 12.5px), light weight mostly
  on large headings, no `antialiased`.
  Keep it that way: check new text at a laptop's normal window size.
- **Order Online** (client direction, Nov 2026): a button beside Reserve in
  the header, on the home opening of phones and tablets, in the phone's
  bottom bar and in the menu, linking to Restaurant Info → Online ordering
  (Toast); hidden if that field is empty.
- **Every live WordPress URL redirects** (`next.config.ts`; an audit of 538
  old paths from the sitemaps and the Wayback Machine).
- **Web Analytics** (cookieless) and **Speed Insights**; the banner on the
  same 1-minute refresh as the rest.
- **Polish:** each page previews as itself when shared (its own address,
  title and description); photos come at the size the screen needs; a
  publish expires the cached pages at once (through the webhook — its first
  real deliveries, Nov 2026, both 200); WCAG AA contrast on every
  page.
- **The home opening is a slideshow** (client direction, Nov 2026): Home
  Page → Opening slideshow (3–4 photographs, each wide and optionally tall),
  now the room, the food and cocktails (`pnpm hero-slides`). Computers
  crossfade every 7 s with a pause button (stopping once the visitor uses
  the controls, while a button is hovered, off screen, or with reduced
  motion); phones never advance by themselves — swipe or arrows; only the
  first photograph loads with the page (`src/components/hero-slideshow.tsx`).
  Research: NN/g, Baymard, WCAG 2.2.2, the WAI-ARIA carousel pattern. (It
  replaced the video reels and, briefly, a single photograph; each slide is
  drawn by `src/components/hero-photo.tsx`.)
  **Since 7 Dec 2026:**
  - **White:** the logo, its line and the header over the photos are white,
    as on the restaurant's gift cards. So is the light button
    (`btn-light`) wherever it sits on black, teal or a photograph.
  - **Shade only where type sits,** in neutral black (ink browned the food):
    - a band behind the header row, which moves down with a closure
      notice;
    - a soft box behind the logo and buttons;
    - a band under the status line.

    Away from the type, photos keep about 80–90% of their brightness (about
    a third before).
  - **Outline buttons on dark backgrounds** add `text-white`, to match.
  - **Hover:** the white button turns gold, only on screens that can hover,
    so a tapped button doesn't stay gold.
- **No "Coming soon" boxes** (Dec 2026). A missing photo or text shows
  nothing in its place.
  - A room without a photo is its words alone, and two such rooms share a
    laptop row.
  - About's kitchen section is one centred column until a chef is
    *featured* in the Studio; then the portrait-and-bio layout returns.
  - Careers shows its "How to apply" panel once that field (or an opening)
    exists.
  - The Private Dining Room has its own photo since 7 Dec. Semi-Private has
    none yet.
- **Gift cards** (Dec 2026). The phone menu has a "Gift Cards" link under
  Order Online, from Site Settings' gift card link.
  - The holiday offer is content, not code: a Happenings listing that
    leads the home page and /happenings and hides itself after 31 Dec,
    and a top-bar message scheduled for 13–24 Dec. The home heading reads
    "What's on at Mission + Market".
- **The top bar holds two messages** (Dec 2026). A closure notice from
  Hours & Closures and the Announcement Banner are worked out separately
  (`src/components/announcement-bar.tsx`). With one due, the bar is as
  before. With both, the closure comes first and each line is itself the
  link; screen readers hear where each goes.
  - Closure lines the site writes keep month and day together, never
    start a row with a dash, and never split a time range (`closureLine`).
  - The Studio help says the banner is for news or an offer, that about
    45 characters fits one phone row, and that closures belong in Hours &
    Closures.
- **Home menu cards follow the Studio's Menus order** (Dec 2026): Dinner,
  Lunch, Happy Hour today. Reorder them in Studio → Menus.
- **Keyboard focus shows everywhere** (Dec 2026). A 2px outline in the
  element's own colour, 4px clear: white on the white buttons, ink on the
  dark ones, and a white frame inside the home page's menu photos. A click
  or tap shows none. Fields get a 2px line when selected, for everyone.
  - The header, the top bar, the /menus tabs and the phone's bottom bar
    never cover what's focused or a linked #section (`scroll-padding` in
    `globals.css`). The top bar's height is `--bar-h`, set by
    `announcement-bar.tsx` while it shows; the /menus tabs stick below
    it, and their height is `--tabs-h` in `globals.css` (keep it in step
    with `menu-switcher.tsx`). A stuck tab counts as already in view, so
    moving along the tabs by keyboard doesn't scroll the page.
  - Links that open a new tab say so to screen readers (`NewTabNote` in
    `ui.tsx`). The inquiry form's date hint and placeholders read at
    4.5:1 or better.
- **The inquiry form's calendar is a month grid again** (Dec 2026).
  Tripleseat opens its date picker inside the form's date row, so the
  form's row, field and button rules in `globals.css` leave
  `.ui-datepicker` out. It keeps Tripleseat's own look; restyling it to
  match the site would be a separate change.
- **Visible polish** (Dec 2026):
  - **Home page menu cards:** a soft shade of neutral black sits behind the
    words only, built like the one behind the logo on the opening; the
    hours are full cream with the photo text shadow. The hours pass 4.5:1
    on every card at every width, and the photos keep their light above
    the words.
  - **The header once scrolled** is solid paper with its hairline, no
    frosted blur, so it no longer turns grey over dark sections.
  - **Line breaks:**
    - "West Coast–inspired" never splits (`Emphasis` in `ui.tsx`; under
      375px the display headings shrink, `--text-display` in
      `globals.css`, so it fits).
    - A two-word italic phrase stays whole.
    - A "+" goes down with the word after it everywhere (`keepDash` in
      `lib/text.ts`).
    - A menu name breaks only between its parts: after a dash first, then
      before a "+" (`Title` in `menu-view.tsx`).
    - About's Recognition line has side margins.
- **Small fixes** (Dec 2026):
  - **The inquiry forms:** Google's reCAPTCHA badge is hidden.
    - Its line sits under Submit instead, as Google's FAQ allows: "This
      site is protected by reCAPTCHA and the Google Privacy Policy and
      Terms of Service apply." (`tripleseat-form.tsx`, `globals.css`).
    - The line is put back if Tripleseat redraws its submit cell.
    - The hidden badge is out of the Tab order.
  - **The menu notices:** the allergen line reads as ordinary text (16px).
    The raw-or-undercooked warning stays in capitals, which Georgia
    requires (Ga. Comp. R. & Regs. R. 511-6-1-.04(7)(e)1; the rule sets
    no form for the allergen notice).
  - **The skip link:** it has padding when focused, and its ring sits
    inside the box.
  - **Home page signature dishes:** a dish reached by keyboard slides into
    view.
  - **Careers:** no empty section when there's nothing to list.
  - **Smaller finishes:** the cards' focus frame has darker edges, and the
    phone's bottom bar is solid paper.
- **Inner-page opening photos** (Dec 2026; a Studio change, no code):
  - Private Dining, About, Visit and Reservations open with the
    photographer's stills instead of the old video-reel frames, which were
    daytime, soft and full of lunch crowds:
    - Private Dining: the private dining room's lit wine wall, cropped;
    - About: a dinner spread at the teal banquette;
    - Visit: a marigold coupe on the bar ledge;
    - Reservations: crème brûlée with red wine.
  - Each photo has alt text.
  - They're sharper on laptops: each photo pixel spans about 1.3 screen
    pixels, against 1.6 before. They're also 13–51% smaller.
  - To change one: Pages → the page → "Photograph at the top".
    - The photo is always centred, so the crop decides what shows; the
      hotspot doesn't apply here.
    - Tall files suit these boxes best (see the next entry for how sizes
      are asked for).
  - About's "The Room" strip now shows four room photos. It leaves out only
    the opening photo's.
- **Photos ask for the width they're drawn at** (Dec 2026).
  - **The problem:** a photo that covers a box taller in shape than itself
    is drawn wider than the box. `sizes` used to name only the box's width,
    so phones got files too small.
  - **The fix:** `coverSizes()` (`src/lib/cover-sizes.ts`) works out
    `sizes` from the photo's shape, after any Studio crop, and the box's.
    It writes the result as media queries, because Safari ignores `max()`
    in `sizes` before 26.4.
  - **Where it's used:** the Holiday Parties opening, the home holiday
    band, gallery and slideshow, the inner-page openings and Reservations.
  - **Phones:** each of those now gets the best file the photo allows.
    Holiday Parties went from 2.6 screen pixels per photo pixel to 1.5, and
    the gallery's first tile from 1.8 to 1.1.
  - **Laptops:** they get the same files as before.
  - **The cost:** on slow 4G the Holiday Parties photo arrives about 0.5 s
    later, about 0.1 s on normal 4G. The home page loads about 26 KB more.
- **The seasonal page up front** (Dec 2026). These show only while a
  Seasonal happening is live, which is the holiday page's own condition:
  - **Laptop header:** a link to it after Private Dining. Below 1440px,
    Happenings steps out of the header (`max-[90rem]:hidden`) so three
    links sit beside the centred logo.
  - **Full-screen menu:** the same link.
  - **Home page:** the seasonal band moves up, right after the welcome.
  - **Where it's built:** the site layout passes the link
    (`seasonalLink()`), `withSeasonal()` in `src/lib/site.ts` places it,
    and the home page's `band` flag gives the menus' label its spacing.
  - **After the season:** with no Seasonal happening, the header, menu and
    home page render exactly as before. The happening's end date takes them
    away within a minute.
  - **The label:** the happening's title, if it is 16 characters or fewer;
    otherwise "Holiday Parties".
- **November photos in six more spots** (Dec 2026; a Studio change plus one
  line of code). The photographer's November evening photos replace the
  last daytime video-reel frames in these spots, and one repeat:
  - **Home, "Private Dining & Events":** a dinner in the private dining room.
  - **Private Dining room cards:**
    - Private Dining Room: its table by lamplight, so the card no longer
      repeats the page's opening photo;
    - Bar Salon: the bar at night;
    - Full Buyout: a cook plating at the counter, with the room behind.
  - **Happenings, Holiday Parties:** a party table by lamplight.
  - **About's opening photo:** the chef at work under the heat lamp.
  - **Alt text:** every photo has it, and it names no one.
  - **Sharpness and weight:** sharper on laptops, at about 1.3 screen pixels
    per photo pixel against 1.6 before. The six files weigh about 27% less.
  - **Room cards' `sizes`:** `rooms.tsx` now uses `coverSizes()`.
    - Beside the words, the box counts as half the width and the full screen
      height. The row is at least 86% tall and grows on short laptops.
    - Above the words, it counts as full width and 60% tall.
    - Tall photos get the same files as before.
  - **To change one:**
    - Private Dining Rooms → the room → Photos (the card shows the first);
    - Home Page → Private dining → "Private dining photograph";
    - Happenings → the happening → Image;
    - Pages → About → "Photograph at the top".
    - Each is centred, so the crop decides what shows.
- **The Google rating** (Dec 2026; code plus a Studio entry). Restaurant
  Info → Social → "Google rating" holds the rating, the number of reviews
  and a "checked on" date that only the Studio shows. The restaurant copies
  them from its Google listing; the site never fetches them.
  - **Where it shows:** five bronze stars and "4.7 on Google · over 1,600
    reviews" under the inquiry text on Private Dining and Holiday Parties.
    On About it sits under the award line, in the same type, with "Read the
    reviews" opening the Google Maps link in a new tab.
  - **The words:** "over", then the count rounded down to a hundred at
    least 50 below it, so the line stays true as reviews come and go. Under
    150 the exact count shows. The stars round down to the half.
  - **An empty rating** hides it everywhere.
  - **Where it's built:** `src/components/google-rating.tsx`, with the words
    and the stars in `src/lib/rating.ts`.
  - **No rating markup** in the structured data: Google doesn't allow it
    for ratings collected elsewhere.
  - **Upkeep:** look at the listing about once a month and update the two
    numbers and the date.
  - **Google Maps link** (Restaurant Info → Contact): it now adds the
    listing's place ID after the address. Directions, Map and "Read the
    reviews" open the exact listing; the address is the fallback.
- **Menu spellings** (Dec 2026, Studio only). Clear misspellings in the
  website menus are corrected, e.g. Shortbread, Couscous, Ice Cream, Add-ons,
  and producers' names (Chateau Ste. Michelle, Tattersall, SweetWater).
  - **Not ours to change:** typos printed inside the PDFs, and wording
    choices. Those go to the restaurant.
  - **The three menu PDFs** now carry proper document titles ("Mission +
    Market — Dinner Menu" etc.). The title was added as an incremental
    update, so the artwork is untouched.
  - **When the restaurant uploads a new PDF,** its title is whatever their
    export sets.
- **`docs/LAUNCH-CHECKLIST.md`** — moving the domain over, step by step.

## Waiting on the client
All three Word documents have been sent (on the Desktop; sources in
`local/client-docs/`): the **menu allergen review** (the kitchen answers per
dish: allergens, raw/undercooked, spellings), the **Studio quick-start
guide** (Menus, Happenings, Closures) and the **content request** (13
items). The restaurant's logins are invited (Administrator, the free plan's
only editing role); by Nov 2026 three restaurant-side people were members,
having signed in with Google (the email invitations are unused).

Where each answer goes — in the Studio unless marked **code**:

| Answer | Where |
| --- | --- |
| Allergens per dish | Restaurant Info → Menu notices → the allergen notice (draft wording in the review). Asterisks and the advisory on the PDFs are the designer's; the Happy Hour PDF has neither. |
| Chef | Team → a person with "Feature on the About page" (portrait, role, bio); replaces the "Meet the chef" placeholder. The previous chef's profile is hidden, not deleted. |
| Room photos | Private Dining Rooms → each room's photos; replaces "Photography to come". |
| Events contact | Restaurant Info → "Private events inquiries email". |
| Chef's tasting | Happenings → "Chef's Tasting Menu" (now "Saturday + Sunday dinner", no price). |
| Careers | Job Openings, each with an Apply link. **Code** if they give only an email — see Backlog. |
| Hours | Hours & Closures (confirmation only; matches the CMS today). |
| Happy hour walk-in only | **Code:** both "Reserve a Table" buttons in `src/app/(site)/menus/[slug]/page.tsx` show on every menu. |
| Link Zakia and TreVele | Already linked: the footer's "Sister restaurants" come from Restaurant Info → "Sister restaurants on Instagram" (the handles on the menus). If they say no, empty that list. |
| Logo vectors | **Code:** `public/brand/*.png` are used as CSS masks (`src/components/logo.tsx`; the mark in `src/components/ui.tsx` is a 53×181 PNG). |
| Domain, Google access, printed QR codes | `docs/LAUNCH-CHECKLIST.md`. |

## Needs the account owner
- **Vercel Production → `SANITY_API_READ_TOKEN`:** replace it with the
  read-only token now in `.env.local` (Sanity token "Website preview
  (read-only)", Viewer role, created 2026-10-26), then redeploy. Until then
  production still uses the Editor robot token; nothing is broken. Not yet
  changed on 2026-10-28.
- **The restaurant's own Vercel account:** they sign up when the domain moves
  over, and the project moves to it (Pro: Vercel limits Hobby to
  non-commercial use) — `docs/LAUNCH-CHECKLIST.md`.
- The domain move.

## Backlog
- **While the seasonal link is up** (low, until 31 Dec):
  - **Happenings on 1024–1439px screens:** it is out of the header, so it
    is reached only from the footer and the home page.
  - **Header balance:** at 1440–1512px it reads a little heavy on the left.
  - **360px phones:** in the open full-screen menu, "Gift Cards" starts
    just below the screen. When tabbed to, its focus ring is cut by a few
    pixels.
- **Image sizes, the rest** (low, Dec 2026; none is soft today):
  - **The home menu cards:** they ask for less than they're drawn at, 1.20
    screen pixels per photo pixel at 1024 wide and 1.09 at 1728.
  - **The gallery on laptops:** the quarter-width tiles ask for about twice
    their drawn width.
  - **Four boxes still use plain `sizes`:** home Bar, home Private Dining,
    the Happenings rows and the About chef photo.
    - They're fine with today's tall photos. Home Private Dining is the
      softest, at 1.37 at 1024 wide, where the panel is 1105px tall.
    - Each is a one-line `coverSizes()` change, needed if a wide photo
      ever goes there.
  - **Cropped photos get capped:** `SanityImage` sets the URL's `h` from the
    uncropped photo's shape. With `fit=max`, a crop narrower than the
    original is then served narrower than asked: the Bar Salon card asks
    for 1920 and gets 1110. The fix belongs in `sanity-image.tsx`, using the
    crop's shape.
- **Photo leftovers** (low, Dec 2026). Evening photos of the room, the bar
  and the private room would end most of these:
  - **Repeats:**
    - The crème brûlée photo now opens Reservations and the dessert menu.
      It is also the Menus page's dessert card and a Happenings card.
    - The marigold coupe also fills the home page's bar panel.
    - The private dining room's opening photo is also home slide 1.
  - **About's "The Room" strip:**
    - It shows four daytime reel frames, about a screen tall on phones.
      The November set has no photo of the main dining room. The strip
      and the home gallery mosaic are the last spots that read as daytime.
    - Its `sizes` says 33vw, but four across the tiles are 25vw, so it
      downloads more than it needs.
  - **Loading blur:** a cropped photo's loading blur is the whole uncropped
    photo, so Private Dining shows a pale top for a moment.
  - **Gallery alt text:** the two crème brûlée photos say "tart" and
    "tuile". It is a ramekin with shortbread.
  - **Bar Salon card:** the set's only bar photo is landscape. At 1728
    wide it draws at 1.54 screen pixels per photo pixel, the most a
    2048px export allows. Larger originals would fix it.
  - **About on short phones:** at 360×780 the first screen cuts at the
    chef's eyes. With the browser's bars showing, it cuts at his crown.
    Only placing the photo above the words on phones would fix that.
  - **Semi-Private:** still no photo. A November photo may show the room;
    waiting on the client.
- **Keyboard leftovers** (low, Dec 2026):
  - On a 360px phone, the lower part of the inquiry message box stays
    under the bottom bar while typing.
  - The focus ring on a link inside a sentence (2px, 4px out) touches the
    words beside it: the reCAPTCHA line's links, and Visit's "Send an
    inquiry".
- **Menu-page leftovers** (low, Dec 2026; all three were on the live site
  before the keyboard fixes):
  - A /menus section address opened directly (a shared link, a new tab)
    can land up to the top bar's height under the menu tabs: the browser
    jumps to the section before `announcement-bar.tsx` sets `--bar-h`.
  - Tabbing back from the first menu tab into the header scrolls the
    page up about half a screen.
  - After a section link (say Lunch → Pizza) and then another page
    reached through the site's links, Back changes the address to the
    section but keeps showing the other page until Back is pressed
    again. The section's history entry is the browser's own (it carries
    no router state), and the Next.js router ignores those on Back.
- **Polish leftovers** (low, Dec 2026):
  - On a 360px phone, a top bar of four rows (only a long custom closure
    message makes one) lets the header's shade dim the top of the logo on
    the opening.
  - Tabbing back into the header on inner pages scrolls the page up in
    jumps.
  - Menu descriptions don't get the "+" rule: two end a line with "+".
    At 280px one dish name now ends a line with "&" ("Creamy Orzo /
    + Parmesan & / Crispy Ham").
- **Careers email:** the Apply link's help text says "Leave blank to use the
  careers email", but there is no careers email field, and a posting
  without a link shows no Apply button. Fix when the client says how to
  apply. Today /careers lists six roles with no way to apply (no openings,
  no "How to apply" text).
- **After the DNS switch:** run `local/url-audit/check-legacy.py` against
  the domain (`local/README.md`).
- **Dependency majors:** `redesign/fall-2026-site` (`c0ac01b`, local) has a
  second session's upgrade (TypeScript 6, ESLint 10, @sanity/client 8, …).
  Unverified and behind `master`: rebase onto `master` in a worktree, build,
  test, ship on its own.
- **`priority` on images** is deprecated in Next 16 for `preload` (still
  works): `page-hero.tsx`, `menus/page.tsx`, `reservations/page.tsx`,
  `holiday-parties/page.tsx`.
- **Opening photograph at full size:** the two set in Nov 2026 are the
  photographer's 2048 px exports — a little soft on large high-density
  screens. Larger exports (2400–3200 px, sRGB) can replace them in the
  Studio; the page offers every width up to the file's own.

## State
- **`master` = live production.** Pushes go out as exact SHAs, built and
  tested in a separate worktree first. The main folder is on `master`.
- The local branch `redesign/fall-2026` must **never** be pushed (its first
  commit carried private notes).
- **Publish webhook** "Website refresh on publish" (created 2026-10-26, on):
  production dataset → `https://missionandmarket.vercel.app/api/revalidate`,
  with the trigger, filter and projection in the route's docblock. Its
  secret is `SANITY_REVALIDATE_SECRET` — `.env.local` matches Vercel
  Production (checked again 2026-10-28 with
  `local/tools/revalidate-check.cjs`). At launch, point it at the domain
  (`docs/LAUNCH-CHECKLIST.md`, step 5).
- **CMS (production dataset, shared with the live site):** written by
  `scripts/fall-2026.ts`, `menus-2026.ts`, `content-v2.ts` and `menus-pdf.ts`.
  Backups: `backups/sanity-production-20261025-2305`, `…20261026-0012` and
  `…20261026-0241.ndjson` (local, gitignored). Additive/hides only. The old
  line-by-line menu data is kept, hidden in the Studio.
- **Env (.env.local only):** `SANITY_API_WRITE_TOKEN` (Editor robot, for the
  scripts), `SANITY_API_READ_TOKEN` (Viewer, for preview),
  `TRIPLESEAT_PUBLIC_KEY`, `SANITY_REVALIDATE_SECRET` (the webhook's; the
  same in Vercel). Vercel Production has `SANITY_API_READ_TOKEN`;
  Sanity CORS allows the vercel.app URL (with credentials) and
  `localhost:3333`.

## Verified (production, 2026-10-26)
- `pnpm build` green, no symlinks in `.next`; eslint + tsc clean;
  `scripts/schedule-check.ts` passes
- All routes 200; all 398 live WordPress URLs land on their intended page,
  query strings kept; no current route caught by a redirect
- Web Analytics and Speed Insights load on the live site (both scripts 200)
- Each page shares as itself (og:url, title, description); every photo has
  a srcset
- Lighthouse, mobile, analytics blocked — performance: home 86, menus 98,
  dinner menu 77, private events 92, happenings 97, visit 94–97;
  accessibility 100 on every page (baseline in `local/lighthouse/`)
- A signed call to `/api/revalidate` refreshed `/visit` at once
  (`x-vercel-cache: REVALIDATED`); the Studio boots on production (sign-in
  screen, no console errors)

## Not verified
- The restaurant's own people using the Studio (their view was checked with
  a stand-in, non-developer login on 28 Nov, including Live preview), and
  Live preview with the read-only token once Vercel has it.
- Safari / Firefox / real devices. On an iPhone: the home photograph, each menu
  (zoom, download), Reserve a Table, the private-events form loading (don't
  submit it), the Toast order and gift-card links.

## Caveats
- On Vercel the prerendered home page reads a different `usePathname()` on
  the server than in the browser (the header stayed opaque above the
  opening until scrolled; fixed with `useSelectedLayoutSegment()`, Nov
  2026). Local builds don't show it: check such things on production.
- The API CDN can serve a query up to a minute old after a write: wait, and
  clear `.next/cache/fetch-cache`, before building to check new content.
- The content scripts **overwrite** the docs they manage — don't re-run once
  the restaurant edits in the Studio.
- Draft mode adds stega markers to strings: clean anything compared or put in
  URLs/metadata (`cleanKeys` in queries.ts; `stegaClean` in metadata/JSON-LD).
- `draftMode()` can't run in `generateStaticParams` — use `getMenuSlugs()`.
- Anything time-of-day (open now, serving now) is computed in the browser —
  pages are cached, so never decide it on the server.
- On `menus-text`, a menu's PDF is passed through
  `menus/[slug]/menu.pdf/route.ts` (download, `noindex`, 60 s edge cache):
  keep menu PDFs well under Vercel's 4.5 MB response limit (they are ~0.6 MB).
  pdf.js and PhotoSwipe are gone with the drawn viewer.
- Vercel + Turbopack: never mark packages external (`serverExternalPackages`)
  — with pnpm it symlinks them into `.next` and Vercel rejects the bundle.
  The same is why the Studio renders in the browser only
  (`studio.tsx`, `ssr: false`): @sanity/vision pulls in shiki.
- Vercel's firewall answers every `/wp-*` path with a 403 before redirects
  run, so old WordPress uploads can't be redirected.
- Hours on Google Maps come from the Business Profile, not the site's
  structured data.
- Web Analytics and Speed Insights load from project-specific paths
  (`/<hash>/script.js`), not `/_vercel/…`, and skip automated browsers
  (`navigator.webdriver`): to check them with Playwright, hide that flag and
  block the event calls so no test visit is recorded.
- Full-page Playwright captures misplace fixed elements; verify the header and
  mobile bar with viewport screenshots.
- `@sanity/icons` v5: import per icon (`@sanity/icons/Bell`).
- Commit messages: write them to a file and use `git commit -F <file>` — a
  heredoc chained with `&& \` runs the message lines as shell commands.
- Keep private-conversation details out of the repo — it is public.

## Resume keyword
`mm-call-followups-2026-11-28`
