// =============================================================
// socketClient – the one Socket.IO connection to the backend
// -------------------------------------------------------------
// The inbox talks over Socket.IO for what has no REST endpoint
// (load a conversation, assign an agent…). Every command is sent as
//   emit('message', { type, payload })
// and the server answers with its own event (e.g. 'load_conversation').
//
//   const data = await socketRequest('load_conversation', payload, {
//     reply: 'load_conversation',            // event that carries the answer
//     match: (data) => data.offset === 0,    // ignore answers to other requests
//     signal,                                // AbortController signal (optional)
//   })
//
// The connection opens on first use with the signed-in user's token (same
// origin as the API – in dev Vite proxies /socket.io) and closes when the
// token changes (sign in / sign out).
// =============================================================
import { io } from 'socket.io-client'
import { API_BASE_URL } from '@/config/app.config'
import { ApiError } from '@/shared/api/apiClient'
import { getAuthToken, subscribeAuthToken } from '@/shared/session/authToken'

// No answer after this long → the request fails
const REPLY_TIMEOUT_MS = 15000

let socket = null
let socketToken = null

function getSocket() {
  const token = getAuthToken()
  if (!token) return null
  if (socket && socketToken === token) return socket
  socket?.disconnect()
  socketToken = token
  socket = io(API_BASE_URL || undefined, { path: '/socket.io', query: { token } })
  return socket
}

// Another user (or none) → drop the old connection
subscribeAuthToken((token) => {
  if (socket && token !== socketToken) {
    socket.disconnect()
    socket = null
    socketToken = null
  }
})

export function socketRequest(type, payload, { reply, match = () => true, signal, timeout = REPLY_TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    const connection = getSocket()
    if (!connection) {
      reject(new ApiError('Not signed in', { status: 401 }))
      return
    }
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const finish = () => {
      clearTimeout(timer)
      connection.off(reply, onReply)
      signal?.removeEventListener('abort', onAbort)
    }
    const onReply = (data) => {
      if (!match(data)) return
      finish()
      resolve(data)
    }
    const onAbort = () => {
      finish()
      reject(new DOMException('Aborted', 'AbortError'))
    }
    // status 0 = no answer, shown like a network error
    const timer = setTimeout(() => {
      finish()
      reject(new ApiError('No answer from the server', { status: 0 }))
    }, timeout)

    connection.on(reply, onReply)
    signal?.addEventListener('abort', onAbort, { once: true })
    connection.emit('message', { type, payload })
  })
}
