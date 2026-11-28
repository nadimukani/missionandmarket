import { Fragment } from 'react'

/** An hours summary from lib/schedule ("Monday – Friday, 11:30am – 3pm", or
 *  "… from 3pm · … from 5pm"), wrapped only between its phrases: one schedule
 *  to a line, and never "– 3pm" left on a line of its own. */
export function HoursText({ text }: { text: string }) {
  return text.split(' · ').map((schedule, i) => (
    <span key={i} className="block">
      {schedule.split(/(?<=,) | (?=from )/).map((phrase, j) => (
        <Fragment key={j}>
          {j ? ' ' : null}
          <span className="inline-block">{phrase}</span>
        </Fragment>
      ))}
    </span>
  ))
}
