import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { api, getUser, logout } from './api'

export default function Home() {
  const { username } = getUser()
  const navigate = useNavigate()
  const notice = useLocation().state?.notice
  const [busy, setBusy] = useState('')
  const [errors, setErrors] = useState({})

  async function run(e, kind) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    setBusy(kind); setErrors({})
    try {
      let id = f.roomId?.trim()
      if (kind === 'create') {
        const roomName = f.roomName.trim()
        if (roomName.length < 3) throw new Error('Room name needs at least 3 characters.')
        id = (await api('rooms', { roomName, roomDescription: f.roomDescription.trim(), creatorName: username })).roomId
      } else await api('rooms/join', { roomId: id, username })
      navigate(`/room/${encodeURIComponent(id)}`)
    } catch (err) { setErrors({ [kind]: err.message }) }
    setBusy('')
  }

  return (
    <div className="home">
      <header><b className="logo">LiveChatX</b><span>{username}</span>
        <button className="link" onClick={() => { logout(); navigate('/signin') }}>Log out</button></header>
      <main>
        {notice && <p className="error" role="alert">{notice}</p>}
        <h1>Where do you want to talk, {username}?</h1>
        <div className="cards">
          <form className="stack card" onSubmit={e => run(e, 'create')}>
            <h2>Start a room</h2>
            <label>Room name<input name="roomName" required /></label>
            <label>Description<textarea name="roomDescription" rows="2" /></label>
            {errors.create && <p className="error">{errors.create}</p>}
            <button disabled={!!busy}>{busy === 'create' ? 'Creating…' : 'Create room'}</button>
          </form>
          <form className="stack card" onSubmit={e => run(e, 'join')}>
            <h2>Join a room</h2>
            <label>Room ID<input name="roomId" required /></label>
            {errors.join && <p className="error">{errors.join}</p>}
            <button disabled={!!busy}>{busy === 'join' ? 'Joining…' : 'Join room'}</button>
          </form>
        </div>
      </main>
      <footer>Created by Suraj Mondal</footer>
    </div>
  )
}
