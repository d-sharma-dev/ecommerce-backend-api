import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { document.title = 'Kartify — Shop Online' }, [])
  useEffect(() => {
    Promise.all([
      api.get('/products/?is_featured=true'),
      api.get('/categories/'),
    ]).then(([p, c]) => {
      setFeatured(p.data.results ?? p.data)
      setCategories(c.data.results ?? c.data)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #111111 0%, #1a1a1a 100%)',
        borderBottom: '1px solid var(--store-border)',
        padding: '80px 32px',
        textAlign: 'center',
      }}>
        <div style={{maxWidth: 640, margin: '0 auto'}}>
          <div style={{
            display: 'inline-block', fontSize: 11, fontWeight: 600,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            color: 'var(--amber)', border: '1px solid rgba(245,197,24,0.3)',
            padding: '5px 14px', borderRadius: 20, marginBottom: 24
          }}>New Arrivals 2026</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: 56,
            fontWeight: 700, lineHeight: 1.1, marginBottom: 20,
            color: 'var(--text)'
          }}>
            Shop the <span style={{color: 'var(--amber)', fontStyle: 'italic'}}>finest</span> products
          </h1>
          <p style={{fontSize: 16, color: 'var(--text-sec)', marginBottom: 36, lineHeight: 1.7}}>
            Discover our curated collection of premium products delivered fast to your doorstep.
          </p>
          <div style={{display: 'flex', gap: 12, justifyContent: 'center'}}>
            <Link to="/shop" className="btn-amber btn-lg">Shop Now</Link>
            <Link to="/shop" className="btn-ghost btn-lg">Browse All</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{maxWidth: 1280, margin: '0 auto', padding: '60px 32px 0'}}>
          <h2 style={{fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 24}}>Shop by Category</h2>
          <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
            {categories.map(c => (
              <Link key={c.id} to={`/shop?category=${c.id}`}
                style={{
                  padding: '10px 22px', borderRadius: 24,
                  border: '1px solid var(--store-border)',
                  color: 'var(--text-sec)', fontSize: 13, fontWeight: 500,
                  transition: 'all 0.15s', background: 'var(--store-card)',
                }}
                onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--amber)'; e.currentTarget.style.color = 'var(--amber)' }}
                onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--store-border)'; e.currentTarget.style.color = 'var(--text-sec)' }}
              >{c.name}</Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section style={{maxWidth: 1280, margin: '0 auto', padding: '60px 32px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28}}>
          <h2 style={{fontFamily: 'var(--font-display)', fontSize: 28}}>Featured Products</h2>
          <Link to="/shop" style={{fontSize: 13, color: 'var(--amber)'}}>View all →</Link>
        </div>

        {loading
          ? <div style={{color: 'var(--text-muted)'}}>Loading…</div>
          : <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20}}>
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        }
      </section>
    </div>
  )
}

function ProductCard({ product: p }) {
  return (
    <Link to={`/product/${p.id}`} style={{textDecoration: 'none'}}>
      <div style={{
        background: 'var(--store-card)', border: '1px solid var(--store-border)',
        borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.2s, transform 0.2s',
        cursor: 'pointer',
      }}
        onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--amber)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
        onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--store-border)'; e.currentTarget.style.transform = 'translateY(0)' }}
      >
        {/* Image */}
        <div style={{height: 200, background: '#222', overflow: 'hidden'}}>
          {p.image_url
            ? <img src={p.image_url} alt={p.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            : <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40}}>📦</div>
          }
        </div>
        {/* Info */}
        <div style={{padding: '14px 16px'}}>
          <div style={{fontSize: 11, color: 'var(--text-muted)', marginBottom: 4}}>{p.category_name ?? p.category}</div>
          <div style={{fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 8}}>{p.name}</div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span style={{fontSize: 16, fontWeight: 700, color: 'var(--amber)'}}>₹{Number(p.price).toLocaleString('en-IN')}</span>
            <span style={{fontSize: 11, color: p.stock > 0 ? 'var(--green)' : 'var(--red)'}}>
              {p.stock > 0 ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}