/**
 * "Order Online" — straight to the restaurant's Toast ordering page (Restaurant
 * Info → Online ordering, so they can change or remove it). A new tab, like
 * the footer's link, so the site stays open behind it.
 */
export function OrderButton({ href, className, children = 'Order Online' }: { href: string; className: string; children?: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
