import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Auth from './Auth'
import Home from './Home'
import Room from './Room'
import { getUser } from './api'
import './styles.css'

function Private({ children }) {
  const from = useLocation().pathname
  return getUser()?.username ? children : <Navigate to="/signin" state={{ from }} replace />
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/signin" element={<Auth key="in" />} />
      <Route path="/signup" element={<Auth key="up" signup />} />
      <Route path="/" element={<Private><Home /></Private>} />
      <Route path="/room/:roomId" element={<Private><Room /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)
