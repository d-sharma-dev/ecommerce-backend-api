import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await axios.post('http://127.0.0.1:8000/api/token/', { email, password })
    localStorage.setItem('access',  data.access)
    localStorage.setItem('refresh', data.refresh)
    localStorage.setItem('user',    JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const logout = () => { localStorage.clear(); setUser(null) }

  const register = async (email, name, password) => {
    await axios.post('http://127.0.0.1:8000/api/auth/register/', {
      email, name, password, role: 'shopper'
    })
    return login(email, password)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)