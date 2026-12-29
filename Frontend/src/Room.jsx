import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getUser } from './api'
import useChat from './useChat'

const clock = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function Room() {
  const { roomId } = useParams()
  const { username } = getUser()
  const { messages, users, supers, banned, online, send, loadBanned } = useChat(roomId, username)
  const [room, setRoom] = useState({})
  const [tab, setTab] = useState('chat')
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  const [top, setTop] = useState(null)
  const end = useRef(null)
  const isCreator = room.creatorName === username

  useEffect(() => { api(`rooms/${roomId}`).then(setRoom).catch(() => {}) }, [roomId])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, tab])

  useEffect(() => {
    let timers = []
    const poll = () => api(`notification/${roomId}/top-liked`).then(list => {
      timers.forEach(clearTimeout)
      timers = [...list, null].map((m, i) => setTimeout(() => setTop(m), i * 5000))
    }).catch(() => {})
    poll()
    const id = setInterval(poll, 60000)
    return () => { clearInterval(id); timers.forEach(clearTimeout) }
  }, [roomId])

  function sendMessage(e) {
    e.preventDefault()
    if (!text.trim() || !online) return
    send('sendMessage', { id: crypto.randomUUID?.() || `msg-${Date.now()}-${Math.random()}`, sender: username, content: text.trim(), type: 'CHAT' })
    setText('')
  }

  async function moderate(path, name, method) {
    setError('')
    try { await api(path, { roomId, username: name }, method); await loadBanned() }
    catch (err) { setError(err.message) }
  }

  async function pay(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const tabRef = window.open('', '_blank') // opened now so it isn't popup-blocked
    setError('')
    try {
      const data = await api('payment', { amount: Number(f.get('amount')), message: f.get('message').trim(), name: username, roomId, currency: 'INR' })
      if (data.status !== 'SUCCESS' || !data.sessionUrl) throw new Error(data.message || 'Payment could not start.')
      if (tabRef) tabRef.location = data.sessionUrl
      else window.location = data.sessionUrl
      setPaying(false)
    } catch (err) { tabRef?.close(); setError(err.message) }
  }

  return (
    <div className="room" data-tab={tab}>
      <header>
        <Link to="/">Leave</Link>
        <div className="title"><b><i className={online ? 'dot on' : 'dot'} />{room.roomName || roomId}</b><small>{online ? room.roomDescription : 'Connecting…'}</small></div>
        <button className="link" onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true))}>{copied ? 'Link copied' : 'Copy link'}</button>
      </header>
      {error && <p className="error banner" role="alert">{error}</p>}
      <section className="chat">
        {top && <p className="top"><b>{top.sender}</b>: {top.content} (👍 {top.likeCount || 0})</p>}
        <div className="scroll">
          {!messages.length && <p className="empty">No messages yet. Say hello.</p>}
          {messages.map((m, i) => m.type !== 'CHAT'
            ? <p className="event" key={i}>{m.sender} {m.type === 'LEAVE' ? 'left' : 'joined'}</p>
            : <article className={m.sender === username ? 'msg own' : 'msg'} key={m.id || i}>
                <small>{m.sender === username ? 'You' : m.sender} at {clock(m.time_ || m.time)}</small>
                <p>{m.content}</p>
                <button className="like" aria-label="Like" onClick={() => send('likeMessage', { id: m.id, sender: username, roomId })}>👍 {m.likeCount || 0}</button>
              </article>)}
          <div ref={end} />
        </div>
        <form className="composer" onSubmit={sendMessage}>
          <input value={text} onChange={e => setText(e.target.value)} maxLength="500" placeholder="Write a message" aria-label="Message" />
          <button disabled={!online}>Send</button>
        </form>
      </section>
      <aside className="people">
        <h3>{users.length} online</h3>
        <ul>{users.map(u => <li key={u}><span className="avatar">{u[0]?.toUpperCase()}</span>{u === username ? 'You' : u}
          {isCreator && u !== username && <button className="link" onClick={() => confirm(`Kick ${u}?`) && moderate('chat/kick', u, 'POST')}>Kick</button>}</li>)}</ul>
        {banned.length > 0 && <><h3>Banned</h3><ul>{banned.map(u => <li key={u}>{u}
          {isCreator && <button className="link" onClick={() => confirm(`Unban ${u}?`) && moderate('moderation/unban', u, 'DELETE')}>Unban</button>}</li>)}</ul></>}
      </aside>
      <aside className="supers">
        <h3>Super Chats</h3>
        <div className="scroll">{!supers.length && <p className="empty">Paid highlights appear here.</p>}
          {supers.map((s, i) => <article className="super" key={i}><b>₹{s.amount}</b><p>{s.message}</p><small>{s.name || 'Anonymous'}</small></article>)}</div>
        {!isCreator && (paying
          ? <form className="stack" onSubmit={pay}>
              <input name="amount" type="number" min="1" step="1" required placeholder="Amount in ₹" aria-label="Amount in rupees" />
              <textarea name="message" maxLength="200" required placeholder="Your message" aria-label="Super Chat message" />
              <button className="gold">Pay and send</button>
              <button type="button" className="link" onClick={() => setPaying(false)}>Cancel</button>
            </form>
          : <button className="gold" onClick={() => setPaying(true)}>Send a Super Chat</button>)}
      </aside>
      <nav>{[['chat', 'Chat'], ['people', 'People'], ['supers', 'Super Chats']].map(([k, label]) =>
        <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>)}</nav>
    </div>
  )
}
