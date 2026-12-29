import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom'
import Assedio from './pages/giochi/assedio'
import { useRecord } from './record'
import './base.css'

function percorso(pathname) {
  const pulito = pathname.replace(/^\/gioco\/assedio(?=\/|$)/, '') || '/'
  const parti = pulito.split('/').filter(Boolean)
  return { schermo: parti[0] || '', extra: parti.slice(1).join('/'), pulito }
}

function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { schermo, extra, pulito } = percorso(pathname)
  const { record, onRecord } = useRecord()
  useEffect(() => {
    if (pulito !== pathname) navigate(pulito, { replace: true })
  }, [pathname, pulito, navigate])
  return (
    <Assedio
      schermo={schermo}
      extra={extra}
      record={record}
      onRecord={onRecord}
      onNav={(p, opts) => navigate(p ? `/${p}` : '/', opts)}
    />
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
