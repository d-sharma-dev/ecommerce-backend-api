import { useState, useEffect } from 'react'
import api from '../../api/axios'
import { TableRowSkeleton } from '../../components/Skeleton'
import { useToast } from '../../components/Toast'

const EMPTY = { name:'', sku:'', description:'', price:'', stock:'', category:'', image_url:'', is_featured:false }

export default function AdminProducts() {
  const [products,   setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(false)
  const [form,       setForm]       = useState(EMPTY)
  const [editId,     setEditId]     = useState(null)
  const [error,      setError]      = useState('')
  const [saving,     setSaving]     = useState(false)
  const [search,     setSearch]     = useState('')
  const { addToast } = useToast()

  useEffect(() => { document.title = 'Products | Kartify' }, [])

  const load = () => {
    Promise.all([api.get('/products/'), api.get('/categories/')]).then(([p, c]) => {
      setProducts(p.data.results ?? p.data)
      setCategories(c.data.results ?? c.data)
    }).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setError(''); setModal('add') }
  const openEdit = (p) => {
    setForm({
      name: p.name, sku: p.sku, description: p.description,
      price: p.price, stock: p.stock,
      category: p.category, image_url: p.image_url ?? '',
      is_featured: p.is_featured
    })
    setEditId(p.id); setError(''); setModal('edit')
  }
  const closeModal = () => setModal(false)

  
  const handleSave = async () => {
    setError(''); setSaving(true)
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) }
      if (modal === 'add') await api.post('/products/', payload)
      else                 await api.patch(`/products/${editId}/`, payload)
      closeModal(); load()
      addToast(modal === 'add' ? 'Product added!' : 'Product updated!', 'success')
    } catch (err) {
      setError(JSON.stringify(err.response?.data ?? 'Error saving product'))
      addToast('Failed to save product.', 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    await api.delete(`/products/${id}/`)
    load()
    addToast('Product deleted.', 'info')
  }

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fade-up">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div>
          <h2 style={{fontFamily:'var(--font-display)',fontSize:28,color:'var(--amber)'}}>Products</h2>
          <p style={{color:'var(--text-muted)',fontSize:13,marginTop:4}}>{products.length} products total</p>
        </div>
        <button className="btn-amber" onClick={openAdd}>+ Add Product</button>
      </div>

      <div style={{marginBottom:16}}>
        <input placeholder="Search by name or SKU…" value={search}
          onChange={e => setSearch(e.target.value)} style={{maxWidth:320}} />
      </div>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th><th>SKU</th><th>Category</th>
              <th>Price</th><th>Stock</th><th>Featured</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({length:5}).map((_,i) => <TableRowSkeleton key={i} cols={7}/>)
              : <>
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} style={{textAlign:'center',color:'var(--text-muted)'}}>No products found</td></tr>
                  )}
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          {p.image_url
                            ? <img src={p.image_url} alt={p.name} style={{width:36,height:36,borderRadius:6,objectFit:'cover',background:'var(--card2)'}} />
                            : <div style={{width:36,height:36,borderRadius:6,background:'var(--card2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>📦</div>
                          }
                          <span className="td-primary">{p.name}</span>
                        </div>
                      </td>
                      <td>{p.sku}</td>
                      <td>{p.category_name ?? p.category}</td>
                      <td className="td-primary">₹{Number(p.price).toLocaleString('en-IN')}</td>
                      <td>
                        <span style={{color: p.stock <= 5 ? 'var(--red)' : p.stock <= 10 ? 'var(--amber)' : 'var(--green)', fontWeight:600}}>
                          {p.stock}
                        </span>
                      </td>
                      <td>{p.is_featured ? <span style={{color:'var(--amber)'}}>★</span> : <span style={{color:'var(--text-muted)'}}>—</span>}</td>
                      <td>
                        <div style={{display:'flex',gap:8}}>
                          <button className="btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                          <button className="btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
            }
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'add' ? 'Add Product' : 'Edit Product'}</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field">
                  <label>Name</label>
                  <input value={form.name} onChange={e => f('name', e.target.value)} placeholder="Product name" />
                </div>
                <div className="field">
                  <label>SKU</label>
                  <input value={form.sku} onChange={e => f('sku', e.target.value)} placeholder="SKU-001" />
                </div>
                <div className="field">
                  <label>Price (₹)</label>
                  <input type="number" value={form.price} onChange={e => f('price', e.target.value)} placeholder="0" />
                </div>
                <div className="field">
                  <label>Stock</label>
                  <input type="number" value={form.stock} onChange={e => f('stock', e.target.value)} placeholder="0" />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select value={form.category} onChange={e => f('category', e.target.value)}>
                    <option value="">— Select —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Image URL</label>
                  <input value={form.image_url} onChange={e => f('image_url', e.target.value)} placeholder="https://…" />
                </div>
                <div className="field full">
                  <label>Description</label>
                  <textarea rows={3} value={form.description} onChange={e => f('description', e.target.value)} placeholder="Product description…" />
                </div>
                <div className="field">
                  <label style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
                    <input type="checkbox" checked={form.is_featured} onChange={e => f('is_featured', e.target.checked)}
                      style={{width:'auto',accentColor:'var(--amber)'}} />
                    Featured product
                  </label>
                </div>
              </div>
              {error && <div className="form-error">{error}</div>}
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn-amber" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : modal === 'add' ? 'Add Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}