import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext()

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }, [])

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id))

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      {/* Toast container */}
      <div style={{
        position: 'fixed', bottom: 24, right: 24,
        display: 'flex', flexDirection: 'column', gap: 10,
        zIndex: 9999, pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 18px', borderRadius: 10, minWidth: 260, maxWidth: 380,
            pointerEvents: 'all', cursor: 'pointer',
            background: t.type === 'success' ? '#1a2e1a' :
                        t.type === 'error'   ? '#2e1a1a' : '#2a2510',
            border: `1px solid ${t.type === 'success' ? 'rgba(76,175,125,0.3)' :
                                  t.type === 'error'   ? 'rgba(232,90,74,0.3)' :
                                                         'rgba(245,197,24,0.3)'}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            animation: 'fadeUp 0.25s ease both',
          }} onClick={() => removeToast(t.id)}>
            <span style={{fontSize: 16}}>
              {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}
            </span>
            <span style={{
              fontSize: 13, fontWeight: 500,
              color: t.type === 'success' ? 'var(--green)' :
                     t.type === 'error'   ? 'var(--red)'   : 'var(--amber)',
            }}>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)