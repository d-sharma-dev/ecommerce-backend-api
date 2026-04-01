import { useState, useEffect } from 'react'
import api from '../../api/axios'

const METHODS  = ['cash', 'upi', 'card', 'netbanking']
const STATUSES = ['pending', 'paid', 'failed']

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(false)
  const [form,     setForm]     = useState({ order: '', amount: '', method: 'cash', status: 'paid' })
  const [error,    setError]    = useState('')
  const [saving,   setSaving]   = useState(false)

  useEffect(() => { document.title = 'Payments | Kartify' }, [])

  const load = () => {
    Promise.all([api.get('/payments/'), api.get('/orders/')]).then(([p, o]) => {
      setPayments(p.data.results ?? p.data)
      setOrders(o.data.results ?? o.data)
    }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSave = async () => {
    setError(''); setSaving(true)
    try {
      await api.post('/payments/', { ...form, amount: Number(form.amount) })
      setModal(false)
      setForm({ order: '', amount: '', method: 'cash', status: 'paid' })
      load()
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? 'Error saving payment'))
    } finally { setSaving(false) }
  }

  const statusColor = s => ({
    paid:    'var(--green)',
    pending: 'var(--amber)',
    failed:  'var(--red)',
  }[s] ?? 'var(--text-muted)')

  if (loading) return <div style={{color:'var(--text-muted)',padding:40}}>Loading…</div>

  const totalPaid = payments
    .filter(p => p.status === 'paid')
    .reduce((s, p) => s + Number(p.amount), 0)

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:28,color:'var(--amber)'}}>Payments</h2>
          <p style={{color:'var(--text-muted)',fontSize:13,marginTop:4}}>
            {payments.length} records · ₹{totalPaid.toLocaleString('en-IN')} collected
          </p>
        </div>
        <button className="btn-amber" onClick={() => { setError(''); setModal(true) }}>+ Record Payment</button>
      </div>

      {/* Table */}
      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Order</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)'}}>No payments recorded yet</td></tr>
            )}
            {payments.map(p => (
              <tr key={p.id}>
                <td className="td-primary">#{p.id}</td>
                <td>Order #{p.order}</td>
                <td className="td-primary">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                <td style={{textTransform:'capitalize'}}>{p.method}</td>
                <td>
                  <span style={{color: statusColor(p.status), fontWeight:600, fontSize:12, textTransform:'capitalize'}}>
                    {p.status}
                  </span>
                </td>
                <td>{new Date(p.created_at).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Record Payment</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{display:'flex',flexDirection:'column',gap:14}}>
                <div className="field">
                  <label>Order</label>
                  <select value={form.order} onChange={e => f('order', e.target.value)}>
                    <option value="">— Select Order —</option>
                    {orders.map(o => (
                      <option key={o.id} value={o.id}>
                        #{o.id} — {o.user_name ?? o.user} — ₹{Number(o.total).toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Amount (₹)</label>
                  <input type="number" value={form.amount} onChange={e => f('amount', e.target.value)} placeholder="0"/>
                </div>
                <div className="field">
                  <label>Method</label>
                  <select value={form.method} onChange={e => f('method', e.target.value)}>
                    {METHODS.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase()+m.slice(1)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Status</label>
                  <select value={form.status} onChange={e => f('status', e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              {error && <div className="form-error" style={{marginTop:12}}>{error}</div>}
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn-amber" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Record Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}