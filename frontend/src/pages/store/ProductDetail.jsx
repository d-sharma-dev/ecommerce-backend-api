import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../components/Toast'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    api.get(`/products/${id}/`).then(r => setProduct(r.data)).finally(() => setLoading(false))
  }, [id])


  
  const handleAddToCart = () => {
    addToCart(product, qty)
    setAdded(true)
    addToast(`${product.name} added to cart!`, 'success')
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) return <div style={{padding:60,color:'var(--text-muted)',textAlign:'center'}}>Loading…</div>
  if (!product) return <div style={{padding:60,color:'var(--text-muted)',textAlign:'center'}}>Product not found.</div>

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:'48px 32px'}}>
      {/* Back */}
      <button className="btn-ghost btn-sm" onClick={() => navigate(-1)} style={{marginBottom:32}}>← Back</button>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:60,alignItems:'start'}}>
        {/* Image */}
        <div style={{borderRadius:16,overflow:'hidden',background:'var(--store-card)',border:'1px solid var(--store-border)',aspectRatio:'1'}}>
          {product.image_url
            ? <img src={product.image_url} alt={product.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
            : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:80}}>📦</div>
          }
        </div>

        {/* Info */}
        <div>
          <div style={{fontSize:12,color:'var(--amber)',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8}}>
            {product.category_name ?? product.category}
          </div>
          <h1 style={{fontFamily:'var(--font-display)',fontSize:40,lineHeight:1.1,marginBottom:16}}>{product.name}</h1>
          <div style={{fontSize:32,fontWeight:700,color:'var(--amber)',marginBottom:20}}>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </div>

          <p style={{fontSize:14,color:'var(--text-sec)',lineHeight:1.8,marginBottom:28}}>
            {product.description || 'No description available.'}
          </p>

          {/* Stock */}
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:28}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:product.stock>0?'var(--green)':'var(--red)'}}/>
            <span style={{fontSize:13,color:product.stock>0?'var(--green)':'var(--red)'}}>
              {product.stock>0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {/* Qty + Add to cart */}
          {product.stock > 0 && (
            <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:20}}>
              <div style={{display:'flex',alignItems:'center',border:'1px solid var(--store-border)',borderRadius:8,overflow:'hidden'}}>
                <button onClick={()=>setQty(q=>Math.max(1,q-1))}
                  style={{padding:'10px 16px',background:'var(--store-card)',border:'none',color:'var(--text)',fontSize:16,cursor:'pointer'}}>−</button>
                <span style={{padding:'10px 20px',fontSize:14,fontWeight:600}}>{qty}</span>
                <button onClick={()=>setQty(q=>Math.min(product.stock,q+1))}
                  style={{padding:'10px 16px',background:'var(--store-card)',border:'none',color:'var(--text)',fontSize:16,cursor:'pointer'}}>+</button>
              </div>
              <button className="btn-amber btn-lg" onClick={handleAddToCart} style={{flex:1}}>
                {added ? '✓ Added to Cart!' : 'Add to Cart'}
              </button>
            </div>
          )}

          {/* Meta */}
          <div style={{borderTop:'1px solid var(--store-border)',paddingTop:20,display:'flex',flexDirection:'column',gap:8}}>
            <div style={{fontSize:12,color:'var(--text-muted)'}}>SKU: <span style={{color:'var(--text-sec)'}}>{product.sku}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}