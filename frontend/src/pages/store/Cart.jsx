import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export default function Cart() {
  const { cart, removeFromCart, updateQty, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()
useEffect(() => { document.title = 'Cart | Kartify' }, [])
  if (cart.length === 0) return (
    <div style={{maxWidth:600,margin:'0 auto',padding:'80px 32px',textAlign:'center'}}>
      <div style={{fontSize:48,marginBottom:16}}>🛒</div>
      <h2 style={{fontFamily:'var(--font-display)',fontSize:28,marginBottom:8}}>Your cart is empty</h2>
      <p style={{color:'var(--text-muted)',marginBottom:28}}>Add some products to get started.</p>
      <Link to="/shop" className="btn-amber btn-lg">Browse Shop</Link>
    </div>
  )

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:'48px 32px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32}}>
        <h1 style={{fontFamily:'var(--font-display)',fontSize:36}}>Your Cart</h1>
        <button className="btn-ghost btn-sm" onClick={clearCart}>Clear All</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:32,alignItems:'start'}}>
        {/* Items */}
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          {cart.map(item => (
            <div key={item.id} style={{
              background:'var(--store-card)',border:'1px solid var(--store-border)',
              borderRadius:12,padding:16,display:'flex',gap:16,alignItems:'center'
            }}>
              {/* Image */}
              <div style={{width:80,height:80,borderRadius:8,overflow:'hidden',background:'#222',flexShrink:0}}>
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24}}>📦</div>
                }
              </div>

              {/* Info */}
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>{item.name}</div>
                <div style={{fontSize:13,color:'var(--amber)',fontWeight:700}}>₹{Number(item.price).toLocaleString('en-IN')}</div>
              </div>

              {/* Qty */}
              <div style={{display:'flex',alignItems:'center',border:'1px solid var(--store-border)',borderRadius:8,overflow:'hidden'}}>
                <button onClick={()=>updateQty(item.id, item.quantity-1)}
                  style={{padding:'8px 14px',background:'var(--store-card)',border:'none',color:'var(--text)',cursor:'pointer'}}>−</button>
                <span style={{padding:'8px 16px',fontSize:13,fontWeight:600}}>{item.quantity}</span>
                <button onClick={()=>updateQty(item.id, item.quantity+1)}
                  style={{padding:'8px 14px',background:'var(--store-card)',border:'none',color:'var(--text)',cursor:'pointer'}}>+</button>
              </div>

              {/* Subtotal */}
              <div style={{fontSize:14,fontWeight:700,minWidth:80,textAlign:'right'}}>
                ₹{(Number(item.price)*item.quantity).toLocaleString('en-IN')}
              </div>

              {/* Remove */}
              <button onClick={()=>removeFromCart(item.id)}
                style={{background:'none',border:'none',color:'var(--text-muted)',fontSize:18,cursor:'pointer',padding:'4px 8px'}}
                onMouseOver={e=>e.currentTarget.style.color='var(--red)'}
                onMouseOut={e=>e.currentTarget.style.color='var(--text-muted)'}
              >×</button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{background:'var(--store-card)',border:'1px solid var(--store-border)',borderRadius:12,padding:24}}>
          <h3 style={{fontFamily:'var(--font-display)',fontSize:20,marginBottom:20}}>Order Summary</h3>

          <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:20}}>
            {cart.map(item=>(
              <div key={item.id} style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                <span style={{color:'var(--text-sec)'}}>{item.name} × {item.quantity}</span>
                <span>₹{(Number(item.price)*item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>

          <div style={{borderTop:'1px solid var(--store-border)',paddingTop:16,marginBottom:24}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:18,fontWeight:700}}>
              <span>Total</span>
              <span style={{color:'var(--amber)'}}>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button className="btn-amber btn-lg" style={{width:'100%'}} onClick={()=>navigate('/checkout')}>
            Proceed to Checkout
          </button>
          <Link to="/shop" style={{display:'block',textAlign:'center',marginTop:12,fontSize:13,color:'var(--text-muted)'}}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}