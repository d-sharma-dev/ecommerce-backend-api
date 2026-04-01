import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../components/Toast'

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ address: '', city: '', state: '', pincode: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { addToast } = useToast()

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }))
useEffect(() => { document.title = 'Checkout | Kartify' }, [])
  const handleOrder = async () => {
    if (!form.address || !form.city || !form.pincode || !form.phone) {
      setError('Please fill all fields.'); return
    }
    setError(''); setLoading(true)
    try {
      const address = `${form.address}, ${form.city}, ${form.state} - ${form.pincode} | Phone: ${form.phone}`
      const payload = {
        address,
        items: cart.map(i => ({ product: i.id, quantity: i.quantity, unit_price: i.price }))
      }
      await api.post('/orders/', payload)
      clearCart()
      addToast('Order placed successfully!', 'success')
      navigate('/my-orders')
    } catch (err) {
      addToast('Failed to place order. Try again.', 'error')  
      setError(JSON.stringify(err.response?.data ?? 'Failed to place order'))
    } finally { setLoading(false) }
  }

  if (cart.length === 0) {
    navigate('/shop'); return null
  }

  return (
    <div style={{maxWidth:1280,margin:'0 auto',padding:'48px 32px'}}>
      <h1 style={{fontFamily:'var(--font-display)',fontSize:36,marginBottom:32}}>Checkout</h1>

      <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:32,alignItems:'start'}}>
        {/* Form */}
        <div style={{background:'var(--store-card)',border:'1px solid var(--store-border)',borderRadius:12,padding:28}}>
          <h3 style={{fontFamily:'var(--font-display)',fontSize:20,marginBottom:20}}>Delivery Details</h3>

          <div className="form-grid">
            <div className="field full">
              <label>Street Address</label>
              <input placeholder="123, MG Road" value={form.address} onChange={e=>f('address',e.target.value)}/>
            </div>
            <div className="field">
              <label>City</label>
              <input placeholder="Mumbai" value={form.city} onChange={e=>f('city',e.target.value)}/>
            </div>
            <div className="field">
              <label>State</label>
              <input placeholder="Maharashtra" value={form.state} onChange={e=>f('state',e.target.value)}/>
            </div>
            <div className="field">
              <label>Pincode</label>
              <input placeholder="400001" value={form.pincode} onChange={e=>f('pincode',e.target.value)}/>
            </div>
            <div className="field">
              <label>Phone</label>
              <input placeholder="9876543210" value={form.phone} onChange={e=>f('phone',e.target.value)}/>
            </div>
          </div>

          {error && <div className="form-error" style={{marginTop:16}}>{error}</div>}
        </div>

        {/* Summary */}
        <div style={{background:'var(--store-card)',border:'1px solid var(--store-border)',borderRadius:12,padding:24}}>
          <h3 style={{fontFamily:'var(--font-display)',fontSize:20,marginBottom:20}}>Order Summary</h3>

          <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:20}}>
            {cart.map(item => (
              <div key={item.id} style={{display:'flex',justifyContent:'space-between',fontSize:13}}>
                <span style={{color:'var(--text-sec)'}}>{item.name} × {item.quantity}</span>
                <span>₹{(Number(item.price)*item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>

          <div style={{borderTop:'1px solid var(--store-border)',paddingTop:16,marginBottom:8}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,color:'var(--text-sec)',marginBottom:8}}>
              <span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:13,color:'var(--text-sec)',marginBottom:16}}>
              <span>Delivery</span><span style={{color:'var(--green)'}}>Free</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:18,fontWeight:700}}>
              <span>Total</span>
              <span style={{color:'var(--amber)'}}>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button className="btn-amber btn-lg" style={{width:'100%',marginTop:20}}
            onClick={handleOrder} disabled={loading}>
            {loading ? 'Placing Order…' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}