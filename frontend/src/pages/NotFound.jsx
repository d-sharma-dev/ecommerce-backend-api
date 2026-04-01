import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', textAlign: 'center', padding: 32
    }}>
      <div style={{
        fontFamily: 'var(--font-display)', fontSize: 120,
        fontWeight: 700, color: 'var(--amber)', lineHeight: 1,
        opacity: 0.15, marginBottom: 8
      }}>404</div>
      <h1 style={{fontFamily: 'var(--font-display)', fontSize: 36, marginBottom: 12}}>
        Page not found
      </h1>
      <p style={{color: 'var(--text-muted)', fontSize: 14, marginBottom: 32}}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={{display: 'flex', gap: 12}}>
        <Link to="/" className="btn-amber">Go Home</Link>
        <Link to="/shop" className="btn-ghost">Browse Shop</Link>
      </div>
    </div>
  )
}