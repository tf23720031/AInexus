const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('ai_nexus_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

// Auth
export interface TokenResponse {
  access_token: string
  token_type: string
  user_id: string
  username: string
}

export interface UserOut {
  id: string
  email: string
  username: string
  created_at: number
}

export const auth = {
  register: (email: string, username: string, password: string) =>
    request<TokenResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password }),
    }),
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<UserOut>('/api/auth/me'),
}

// Conversations
export interface ConversationOut {
  id: string
  user_id: string
  title: string
  mode: string
  created_at: number
  updated_at: number
  messages: MessageOut[]
}

export interface MessageOut {
  id: string
  conversation_id: string
  type: string
  ai_name?: string
  ai_role?: string
  content: string
  timestamp: number
  is_invalidated: boolean
  branch_parent_id?: string
}

export const conversations = {
  list: () => request<ConversationOut[]>('/api/conversations'),
  create: (title?: string, mode?: string) =>
    request<ConversationOut>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ title, mode }),
    }),
  get: (id: string) => request<ConversationOut>(`/api/conversations/${id}`),
  update: (id: string, data: { title?: string; mode?: string }) =>
    request<ConversationOut>(`/api/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<void>(`/api/conversations/${id}`, { method: 'DELETE' }),
}

// Messages
export const messages = {
  list: (convId: string) => request<MessageOut[]>(`/api/conversations/${convId}/messages`),
  edit: (convId: string, msgId: string, content: string) =>
    request<MessageOut>(`/api/conversations/${convId}/messages/${msgId}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    }),
  delete: (convId: string, msgId: string) =>
    request<void>(`/api/conversations/${convId}/messages/${msgId}`, { method: 'DELETE' }),
}

// AI Providers
export interface AIProviderOut {
  id: string
  name: string
  base_url?: string
  model?: string
  is_active: boolean
  has_key: boolean
}

export const providers = {
  list: () => request<AIProviderOut[]>('/api/providers'),
  add: (name: string, api_key: string, base_url?: string, model?: string) =>
    request<AIProviderOut>('/api/providers', {
      method: 'POST',
      body: JSON.stringify({ name, api_key, base_url, model }),
    }),
  update: (id: string, data: Partial<{ api_key: string; base_url: string; model: string; is_active: boolean }>) =>
    request<AIProviderOut>(`/api/providers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<void>(`/api/providers/${id}`, { method: 'DELETE' }),
}

// Groups
export interface GroupOut {
  id: string
  name: string
  invite_code: string
  owner_id: string
  created_at: number
  member_count: number
}

export const groups = {
  list: () => request<GroupOut[]>('/api/groups'),
  create: (name: string) =>
    request<GroupOut>('/api/groups', { method: 'POST', body: JSON.stringify({ name }) }),
  join: (invite_code: string) =>
    request<GroupOut>(`/api/groups/join/${invite_code}`, { method: 'POST', body: '{}' }),
}

// SSE stream helper
export function streamMessages(
  convId: string,
  content: string,
  language: string,
  signal: AbortSignal,
  onEvent: (event: SSEEvent) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const token = getToken()
    fetch(`${BASE}/api/conversations/${convId}/messages/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content, language }),
      signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Stream request failed')
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })

          const lines = buffer.split('\n\n')
          buffer = lines.pop() ?? ''

          for (const block of lines) {
            const dataLine = block.split('\n').find((l) => l.startsWith('data: '))
            if (!dataLine) continue
            try {
              const event: SSEEvent = JSON.parse(dataLine.slice(6))
              onEvent(event)
              if (event.type === 'done') {
                resolve()
                return
              }
            } catch {}
          }
        }
        resolve()
      })
      .catch((err) => {
        if (err.name === 'AbortError') resolve()
        else reject(err)
      })
  })
}

export type SSEEvent =
  | { type: 'user_message'; message_id: string; content: string; timestamp: number }
  | { type: 'step_start'; ai_name: string; role: string; message_id: string }
  | { type: 'chunk'; ai_name: string; role: string; content: string }
  | { type: 'step_done'; ai_name: string; message_id: string }
  | { type: 'done' }
  | { type: 'error'; content: string }
