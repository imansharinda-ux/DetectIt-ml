import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="section hero-plain rise">
      <div className="container stack-lg">
        <div className="eyebrow">404</div>
        <h1 className="display">This page doesn't exist.</h1>
        <Link to="/" className="btn btn--primary">Check a link</Link>
      </div>
    </section>
  )
}
