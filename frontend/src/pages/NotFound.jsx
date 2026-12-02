import { Link } from 'react-router'
import usePageTitle from '../usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <section className="card">
      <h1>Page not found</h1>
      <p>That address does not exist in stoX.</p>
      <Link to="/">Go to the dashboard</Link>
    </section>
  )
}
