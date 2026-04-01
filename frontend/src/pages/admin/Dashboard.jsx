import { useState, useEffect } from 'react'
import api from '../../api/axios'

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null)
  const [orders, setOrders]   = useState([])
  const [lowStock, setLowStock] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
     document.title = 'Dashboard | Kartify' 
    api.get('/dashboard/kpis/').then(r => {
      const d = r.data
      setStats({
        total_revenue:  d.total_revenue,
        total_orders:   d.total_orders,
        pending_orders: d.pending_orders,
        total_products: d.total_products,
        low_stock_count: d.low_stock,
        total_users:    d.new_shoppers,
      })
      setOrders(d.recent_orders)
      setLowStock(d.low_stock_products)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{color:'var(--text-muted)',padding:40}}>Loading…</div>

  const KPI = ({ label, value, sub, color }) => (
    <div className="card" style={{padding:'24px 28px'}}>
      <div style={{fontSize:12,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:10}}>{label}</div>
      <div style={{fontSize:32,fontWeight:700,color: color ?? 'var(--text)',fontFamily:'var(--font-display)'}}>{value}</div>
      {sub && <div style={{fontSize:12,color:'var(--text-muted)',marginTop:6}}>{sub}</div>}
    </div>
  )

  const statusColor = s => ({
    pending:'chip-pending', confirmed:'chip-confirmed',
    shipped:'chip-shipped', delivered:'chip-delivered', cancelled:'chip-cancelled'
  }[s] ?? 'chip-pending')

  return (
    <div className="fade-up">
      <h2 style={{fontFamily:'var(--font-display)',fontSize:28,color:'var(--amber)',marginBottom:6}}>Dashboard</h2>
      <p style={{color:'var(--text-muted)',marginBottom:28,fontSize:13}}>Welcome back — here's what's happening.</p>

      {/* KPI row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:32}}>
        <KPI label="Total Revenue"  value={`₹${Number(stats?.total_revenue ?? 0).toLocaleString('en-IN')}`} sub="all time" color="var(--amber)" />
        <KPI label="Total Orders"   value={stats?.total_orders   ?? 0} sub={`${stats?.pending_orders ?? 0} pending`} />
        <KPI label="Products"       value={stats?.total_products ?? 0} sub={`${stats?.low_stock_count ?? 0} low stock`} />
        <KPI label="Customers"      value={stats?.total_users    ?? 0} sub="registered" />
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:20}}>
        {/* Recent orders */}
        <div className="card">
          <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',fontWeight:600,fontSize:13}}>Recent Orders</div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan={5} style={{textAlign:'center',color:'var(--text-muted)'}}>No orders yet</td></tr>
              )}
              {orders.map(o => (
                <tr key={o.id}>
                  <td className="td-primary">#{o.id}</td>
                  <td>{o.user_name ?? o.user}</td>
                  <td className="td-primary">₹{Number(o.total).toLocaleString('en-IN')}</td>
                  <td><span className={`chip ${statusColor(o.status)}`}><span className="chip-dot"/>  {o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Low stock */}
        <div className="card" style={{alignSelf:'start'}}>
          <div style={{padding:'16px 20px',borderBottom:'1px solid var(--border)',fontWeight:600,fontSize:13}}>Low Stock Alert</div>
          {lowStock.length === 0
            ? <div style={{padding:20,color:'var(--text-muted)',fontSize:13}}>All products well stocked ✓</div>
            : lowStock.slice(0,8).map(p => (
              <div key={p.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 20px',borderBottom:'1px solid var(--border)'}}>
                <span style={{fontSize:13,color:'var(--text)',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.name}</span>
                <span style={{fontSize:12,fontWeight:600,color: p.stock <= 5 ? 'var(--red)' : 'var(--amber)',marginLeft:12}}>{p.stock} left</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}