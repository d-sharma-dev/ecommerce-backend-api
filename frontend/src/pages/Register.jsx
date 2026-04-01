import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm]     = useState({ name: '', email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await register(form.email, form.name, form.password)
      navigate('/')
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Registration failed'))
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-up">
        <div className="auth-logo"><span className="store-logo-x">x</span>MART</div>
        <h1>Create account</h1>
        <p className="auth-sub">Join ecsMART today</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Full Name</label>
            <input placeholder="John Doe"
              value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="field" style={{marginTop:14}}>
            <label>Email</label>
            <input type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="field" style={{marginTop:14}}>
            <label>Password</label>
            <input type="password" placeholder="min 6 characters"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          {error && <div className="form-error" style={{marginTop:12}}>{error}</div>}
          <button type="submit" className="btn-amber" style={{width:'100%',marginTop:20,padding:'12px'}} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}