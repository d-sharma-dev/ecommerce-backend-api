import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'

const STEPS = [
  { key: 'pending',   color: '#FFFFFF' },
  { key: 'confirmed', color: '#F5C518' },
  { key: 'shipped',   color: '#4A9EFF' },
  { key: 'delivered', color: '#4CAF7D' },
]

function StatusTimeline({ status }) {
  if (status === 'cancelled') return (
    <div style={{display:'flex',alignItems:'center',gap:8,marginTop:12}}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'var(--red)'}}/>
      <span style={{fontSize:12,color:'var(--red)',fontWeight:500}}>Order Cancelled</span>
    </div>
  )
useEffect(() => { document.title = 'My Orders | Kartify' }, [])
  const currentIndex = STEPS.findIndex(s => s.key === status?.toLowerCase())

  return (
    <div style={{display:'flex',alignItems:'center',marginTop:16}}>
      {STEPS.map((step, i) => {
        const done   = i <= currentIndex
        const active = i === currentIndex
        const color  = step.color
        return (
          <div key={step.key} style={{display:'flex',alignItems:'center',flex: i < STEPS.length-1 ? 1 : 'none'}}>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
              <div style={{
                width: active ? 26 : 20, height: active ? 26 : 20,
                borderRadius: '50%', flexShrink: 0,
                background: done ? color : 'var(--card2)',
                border: `2px solid ${done ? color : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s',
                boxShadow: active ? `0 0 10px ${color}66` : 'none',
              }}>
                {done && <span style={{fontSize:10,color:'#000',fontWeight:700}}>✓</span>}
              </div>
              <span style={{
                fontSize:10, fontWeight: active ? 600 : 400,
                color: done ? color : 'var(--text-muted)',
                textTransform:'capitalize', whiteSpace:'nowrap',
              }}>{step.key}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex:1, height:2, marginBottom:18,
                background: i < currentIndex ? STEPS[i].color : 'var(--border)',
                transition: 'background 0.3s',
              }}/>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function MyOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/').then(r => setOrders(r.data.results ?? r.data))
      .finally(() => setLoading(false))
  }, [])

  const statusClass = s => ({
    pending:'chip-pending', confirmed:'chip-confirmed',
    shipped:'chip-shipped', delivered:'chip-delivered', cancelled:'chip-cancelled'
  }[s] ?? 'chip-pending')

  if (loading) return <div style={{padding:60,color:'var(--text-muted)',textAlign:'center'}}>Loading…</div>

  if (orders.length === 0) return (
    <div style={{maxWidth:600,margin:'0 auto',padding:'80px 32px',textAlign:'center'}}>
      <div style={{fontSize:48,marginBottom:16}}>📦</div>
      <h2 style={{fontFamily:'var(--font-display)',fontSize:28,marginBottom:8}}>No orders yet</h2>
      <p style={{color:'var(--text-muted)',marginBottom:28}}>Start shopping to see your orders here.</p>
      <Link to="/shop" className="btn-amber btn-lg">Browse Shop</Link>
    </div>
  )

  return (
    <div style={{maxWidth:900,margin:'0 auto',padding:'48px 32px'}}>
      <h1 style={{fontFamily:'var(--font-display)',fontSize:36,marginBottom:8}}>My Orders</h1>
      <p style={{color:'var(--text-muted)',fontSize:13,marginBottom:32}}>{orders.length} orders placed</p>

      <div style={{display:'flex',flexDirection:'column',gap:16}}>
        {orders.map(o => (
          <div key={o.id} style={{
            background:'var(--store-card)',border:'1px solid var(--store-border)',
            borderRadius:12,padding:24
          }}>
            {/* Header */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <div>
                <div style={{fontWeight:700,fontSize:15}}>Order #{o.id}</div>
                <div style={{fontSize:12,color:'var(--text-muted)',marginTop:2}}>
                  {new Date(o.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}
                </div>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:16}}>
                <div style={{fontWeight:700,fontSize:16,color:'var(--amber)'}}>
                  ₹{Number(o.total).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Items */}
            {(o.items ?? []).length > 0 && (
              <div style={{borderTop:'1px solid var(--store-border)',paddingTop:16,display:'flex',flexDirection:'column',gap:10}}>
                {o.items.map((item, i) => (
                  <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{width:40,height:40,borderRadius:6,overflow:'hidden',background:'#222',flexShrink:0}}>
                        {item.product_image
                          ? <img src={item.product_image} alt={item.product_name} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                          : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center'}}>📦</div>
                        }
                      </div>
                      <div>
                        <div style={{fontSize:13,fontWeight:500}}>{item.product_name}</div>
                        <div style={{fontSize:12,color:'var(--text-muted)'}}>Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div style={{fontSize:13,fontWeight:600}}>
                      ₹{(item.quantity * item.unit_price).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Address */}
            {o.address && (
              <div style={{marginTop:16,paddingTop:16,borderTop:'1px solid var(--store-border)',fontSize:12,color:'var(--text-muted)'}}>
                📍 {o.address}
              </div>
            )}

            {/* Status Timeline */}
            <StatusTimeline status={o.status} />

          </div>
        ))}
      </div>
    </div>
  )
}