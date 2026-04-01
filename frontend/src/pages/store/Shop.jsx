import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import { ProductCardSkeleton } from '../../components/Skeleton'

function ProductCard({ product: p }) {
  return (
    <Link to={`/product/${p.id}`} style={{textDecoration:'none'}}>
      <div style={{
        background:'var(--store-card)', border:'1px solid var(--store-border)',
        borderRadius:12, overflow:'hidden', transition:'border-color 0.2s, transform 0.2s',
      }}
        onMouseOver={e=>{e.currentTarget.style.borderColor='var(--amber)';e.currentTarget.style.transform='translateY(-2px)'}}
        onMouseOut={e=>{e.currentTarget.style.borderColor='var(--store-border)';e.currentTarget.style.transform='translateY(0)'}}
      >
        <div style={{height:200,background:'#222',overflow:'hidden'}}>
          {p.image_url
            ? <img src={p.image_url} alt={p.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
            : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40}}>📦</div>
          }
        </div>
        <div style={{padding:'14px 16px'}}>
          <div style={{fontSize:11,color:'var(--text-muted)',marginBottom:4}}>{p.category_name ?? p.category}</div>
          <div style={{fontWeight:600,fontSize:14,color:'var(--text)',marginBottom:8}}>{p.name}</div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{fontSize:16,fontWeight:700,color:'var(--amber)'}}>₹{Number(p.price).toLocaleString('en-IN')}</span>
            <span style={{fontSize:11,color:p.stock>0?'var(--green)':'var(--red)'}}>
              {p.stock>0?'In Stock':'Out of Stock'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function Shop() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedCat = searchParams.get('category') ?? ''
  const [priceMax,  setPriceMax]  = useState(50000)
  const [sortBy,    setSortBy]    = useState('default')
  const [search,    setSearch]    = useState('')

  useEffect(() => {
    Promise.all([api.get('/products/'), api.get('/categories/')]).then(([p, c]) => {
      setProducts(p.data.results ?? p.data)
      setCategories(c.data.results ?? c.data)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = products
    .filter(p => !selectedCat || String(p.category) === String(selectedCat))
    .filter(p => Number(p.price) <= priceMax)
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'price_asc')  return Number(a.price) - Number(b.price)
      if (sortBy === 'price_desc') return Number(b.price) - Number(a.price)
      if (sortBy === 'name')       return a.name.localeCompare(b.name)
      return 0
    })

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:'40px 32px'}}>
      <h1 style={{fontFamily:'var(--font-display)',fontSize:36,marginBottom:8}}>Shop</h1>
      <p style={{color:'var(--text-muted)',fontSize:13,marginBottom:32}}>{filtered.length} products found</p>

      <div style={{display:'grid',gridTemplateColumns:'240px 1fr',gap:32}}>

        {/* Sidebar */}
        <aside>
          {/* Search */}
          <div style={{marginBottom:28}}>
            <div style={{fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginBottom:10}}>Search</div>
            <input placeholder="Search products…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>

          {/* Categories */}
          <div style={{marginBottom:28}}>
            <div style={{fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginBottom:10}}>Category</div>
            {[{id:'',name:'All'},...categories].map(c=>(
              <div key={c.id} onClick={()=>setSearchParams(c.id?{category:c.id}:{})}
                style={{
                  padding:'8px 12px', borderRadius:8, cursor:'pointer',
                  fontSize:13, marginBottom:4,
                  background: String(selectedCat)===String(c.id) ? 'var(--amber-dim)' : 'transparent',
                  color:      String(selectedCat)===String(c.id) ? 'var(--amber)' : 'var(--text-sec)',
                  border:     String(selectedCat)===String(c.id) ? '1px solid rgba(245,197,24,0.2)' : '1px solid transparent',
                  transition: 'all 0.15s',
                }}
              >{c.name}</div>
            ))}
          </div>

          {/* Price */}
          <div style={{marginBottom:28}}>
            <div style={{fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginBottom:10}}>
              Max Price: <span style={{color:'var(--amber)'}}>₹{priceMax.toLocaleString('en-IN')}</span>
            </div>
            <input type="range" min={0} max={50000} step={500} value={priceMax}
              onChange={e=>setPriceMax(Number(e.target.value))}
              style={{width:'100%',accentColor:'var(--amber)'}}/>
          </div>

          {/* Sort */}
          <div>
            <div style={{fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',color:'var(--text-muted)',marginBottom:10}}>Sort By</div>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
              <option value="default">Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </aside>

        {/* Grid */}
        <div>
          {loading
            ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
                {Array.from({length:8}).map((_,i) => <ProductCardSkeleton key={i}/>)}
                </div>
            : filtered.length === 0
                ? <div style={{color:'var(--text-muted)',padding:40,textAlign:'center'}}>No products match your filters.</div>
                : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:20}}>
                    {filtered.map(p=><ProductCard key={p.id} product={p}/>)}
                  </div>
          }
        </div>
      </div>
    </div>
  )
}