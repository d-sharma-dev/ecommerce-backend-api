import { useState, useEffect } from 'react'
import api from '../../api/axios'
import { useToast } from '../../components/Toast'

const STATUSES = ['pending','confirmed','shipped','delivered','cancelled']

export default function AdminOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)  // selected order
  const [filter,  setFilter]  = useState('all')
  const [updating, setUpdating] = useState(false)
  const { addToast } = useToast()

  useEffect(() => { document.title = 'Orders | Kartify' }, [])

  const load = () => {
    api.get('/orders/').then(r => {
      setOrders(r.data.results ?? r.data)
    }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const statusClass = s => ({
    pending:'chip-pending', confirmed:'chip-confirmed',
    shipped:'chip-shipped', delivered:'chip-delivered', cancelled:'chip-cancelled'
  }[s] ?? 'chip-pending')

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(true)
    try {
      await api.patch(`/orders/${orderId}/`, { status: newStatus })
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
      if (modal?.id === orderId) setModal(prev => ({ ...prev, status: newStatus }))
    } finally { setUpdating(false) }
    addToast(`Order status updated to ${newStatus}`, 'success')
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  if (loading) return <div style={{color:'var(--text-muted)',padding:40}}>Loading…</div>

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:28,color:'var(--amber)'}}>Orders</h2>
          <p style={{color:'var(--text-muted)',fontSize:13,marginTop:4}}>{orders.length} orders total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{display:'flex',gap:8,marginBottom:20}}>
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{
              padding:'6px 16px', borderRadius:20, fontSize:12, fontWeight:500,
              background: filter === s ? 'var(--amber)' : 'transparent',
              color:      filter === s ? '#000' : 'var(--text-muted)',
              border:     filter === s ? 'none' : '1px solid var(--border)',
              cursor:'pointer'
            }}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
            <span style={{marginLeft:6,opacity:0.7}}>
              {s === 'all' ? orders.length : orders.filter(o => o.status === s).length}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th><th>Customer</th><th>Items</th>
              <th>Total</th><th>Status</th><th>Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{textAlign:'center',color:'var(--text-muted)'}}>No orders found</td></tr>
            )}
            {filtered.map(o => (
              <tr key={o.id}>
                <td className="td-primary">#{o.id}</td>
                <td>{o.user_name ?? o.user}</td>
                <td>{o.items?.length ?? o.item_count ?? '—'}</td>
                <td className="td-primary">₹{Number(o.total).toLocaleString('en-IN')}</td>
                <td><span className={`chip ${statusClass(o.status)}`}><span className="chip-dot"/>{o.status}</span></td>
                <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                <td>
                  <button className="btn-ghost btn-sm" onClick={() => setModal(o)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order detail modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order #{modal.id}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="modal-body">

              {/* Customer + address */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:20}}>
                <div className="card" style={{padding:16}}>
                  <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:8}}>Customer</div>
                  <div style={{fontWeight:600}}>{modal.user_name ?? modal.user}</div>
                  <div style={{fontSize:12,color:'var(--text-muted)',marginTop:4}}>{modal.user_email ?? ''}</div>
                </div>
                <div className="card" style={{padding:16}}>
                  <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:8}}>Delivery Address</div>
                  <div style={{fontSize:13,color:'var(--text-sec)'}}>{modal.address ?? '—'}</div>
                </div>
              </div>

              {/* Items */}
              <div style={{marginBottom:20}}>
                <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:10}}>Items</div>
                <div className="card">
                  {(modal.items ?? []).length === 0
                    ? <div style={{padding:16,color:'var(--text-muted)',fontSize:13}}>No item details available</div>
                    : (modal.items ?? []).map((item, i) => (
                      <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 16px',borderBottom:'1px solid var(--border)'}}>
                        <div>
                          <div style={{fontSize:13,fontWeight:500}}>{item.product_name ?? item.product}</div>
                          <div style={{fontSize:12,color:'var(--text-muted)'}}>Qty: {item.quantity} × ₹{Number(item.unit_price).toLocaleString('en-IN')}</div>
                        </div>
                        <div style={{fontWeight:600}}>₹{(item.quantity * item.unit_price).toLocaleString('en-IN')}</div>
                      </div>
                    ))
                  }
                  <div style={{display:'flex',justifyContent:'flex-end',padding:'12px 16px',fontWeight:700,fontSize:15}}>
                    Total: ₹{Number(modal.total).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Status update */}
              <div>
                <div style={{fontSize:11,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:10}}>Update Status</div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                  {STATUSES.map(s => (
                    <button key={s} disabled={updating}
                      onClick={() => handleStatusChange(modal.id, s)}
                      style={{
                        padding:'7px 18px', borderRadius:20, fontSize:12, fontWeight:500, cursor:'pointer',
                        background: modal.status === s ? 'var(--amber)' : 'transparent',
                        color:      modal.status === s ? '#000' : 'var(--text-muted)',
                        border:     modal.status === s ? 'none' : '1px solid var(--border)',
                      }}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}