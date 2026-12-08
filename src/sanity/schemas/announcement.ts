import { defineField, defineType } from 'sanity'

/**
 * Singleton. The one-line banner across the top of every page, for news or
 * an offer. Its own Studio item rather than a field buried in Restaurant
 * Info, so a manager finds it in a hurry.
 *
 * Closures and special hours don't go here: Hours & Closures puts its own
 * notice in the same bar. When both are due, the closure shows first and this
 * message beside it, each line its own link (components/announcement-bar.tsx).
 *
 * The optional window means a notice can be scheduled ahead and comes down on
 * its own; nobody has to remember to switch it off the next morning.
 */
export const announcement = defineType({
  name: 'announcement',
  title: 'Announcement Banner',
  type: 'document',
  fields: [
    defineField({
      name: 'enabled',
      title: 'Show the banner',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'message',
      type: 'string',
      description: `News or an offer in one short line, e.g. "Buy $100 in gift cards, get a free $20 gift card" — about 45 characters keeps it to one line on a phone. Closures come from Hours & Closures, which shows them alongside this message, so don't add them here.`,
      validation: (r) =>
        r.max(140).custom((value, context) => {
          const enabled = (context.document as { enabled?: boolean })?.enabled
          return enabled && !value ? 'Add a message, or switch the banner off.' : true
        }),
    }),
    defineField({
      name: 'linkLabel',
      title: 'Link text (optional)',
      type: 'string',
      description: 'e.g. "Gift cards". While a closure notice is also showing, the message itself becomes the link.',
    }),
    defineField({
      name: 'linkUrl',
      title: 'Link (optional)',
      type: 'url',
      description: 'A page on this site such as /visit, or a full web address.',
      validation: (r) =>
        r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
    }),
    defineField({
      name: 'startsAt',
      title: 'Start showing (optional)',
      type: 'datetime',
      description: 'Leave blank to show it as soon as it is published.',
    }),
    defineField({
      name: 'endsAt',
      title: 'Stop showing (optional)',
      type: 'datetime',
      description: 'The banner comes down by itself after this moment.',
    }),
  ],
  preview: {
    select: { enabled: 'enabled', message: 'message' },
    prepare: ({ enabled, message }) => ({
      title: 'Announcement Banner',
      subtitle: enabled ? message || 'On — no message yet' : 'Off',
    }),
  },
})
