import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { api, WS_URL } from './api'

export default function useChat(roomId, username) {
  const [messages, setMessages] = useState([])
  const [users, setUsers] = useState([])
  const [supers, setSupers] = useState([])
  const [banned, setBanned] = useState([])
  const [online, setOnline] = useState(false)
  const client = useRef(null)
  const navigate = useNavigate()

  const loadBanned = () => api(`moderation/banned-users/${roomId}`)
    .then(list => Array.isArray(list) && setBanned(list)).catch(() => {})

  useEffect(() => {
    let leaving = false, timer
    const query = new URLSearchParams({ username, roomId })
    const c = new Client({
      webSocketFactory: () => new SockJS(`${WS_URL}?${query}`),
      reconnectDelay: 0, // a kicked user must not reconnect by itself
      onConnect: () => {
        setOnline(true)
        const on = (topic, fn) => c.subscribe(`/topic/${roomId}${topic}`, m => fn(JSON.parse(m.body)))
        on('', m => setMessages(all => [...all, { time: new Date().toISOString(), ...m, time_: m.timestamp }]))
        on('.users', d => setUsers(d.users || []))
        on('.like', u => setMessages(all => all.map(m => m.id === u.id ? { ...m, likeCount: u.likeCount } : m)))
        on('.superchat', s => setSupers(all => [s, ...all]))
        send('addUser', { sender: username, type: 'JOIN' })
        loadBanned()
        timer = setTimeout(() => send('getUsers', {}), 500)
      },
      onWebSocketClose: () => {
        if (!leaving) navigate('/', { state: { notice: 'You were disconnected: the room closed, you were removed, or the server is unreachable.' } })
      },
    })
    const send = (action, body) => c.publish({ destination: `/app/chat/${roomId}/${action}`, body: JSON.stringify(body) })
    client.current = { send, c }
    c.activate()
    return () => { leaving = true; clearTimeout(timer); c.deactivate() }
  }, [roomId, username])

  const send = (action, body) => client.current?.c.connected && client.current.send(action, body)
  return { messages, users, supers, banned, online, send, loadBanned }
}
