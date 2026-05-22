'use client'

import { useCallback, useRef } from 'react'
import type { AIName } from '@/types'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'
import { streamMessages, conversations as convApi } from '@/lib/api'
import { detectLanguage } from '@/lib/simulation/engine'

export function useRealAIFlow() {
  const store = useWorkspaceStore()
  const { isLoggedIn } = useAuthStore()
  const abortRef = useRef<AbortController | null>(null)

  const stopFlow = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    store.setFlowRunning(false)
    // finalize any streaming messages
    const { conversations, activeConversationId } = store
    const conv = conversations.find((c) => c.id === activeConversationId)
    if (conv) {
      conv.messages.forEach((m) => {
        if (m.isStreaming) store.finalizeMessage(m.id)
      })
    }
    const names = ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'System'] as const
    names.forEach((n) => store.setAIStatus(n, 'idle'))
  }, [store])

  const runRealFlow = useCallback(
    async (userInput: string, convId: string) => {
      if (store.isFlowRunning) return
      store.setFlowRunning(true)
      store.setWorkflowSteps([])

      const names = ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'System'] as const
      names.forEach((n) => store.setAIStatus(n, 'idle'))

      const language = detectLanguage(userInput)
      abortRef.current = new AbortController()

      // Track per-AI message state
      const stepIndex: Record<string, number> = {}
      let stepCounter = 0
      const aiMessageMap: Record<string, string> = {} // ai_name -> local message id
      const aiContentMap: Record<string, string> = {}

      try {
        await streamMessages(convId, userInput, language, abortRef.current.signal, (event) => {
          if (event.type === 'user_message') {
            // User message was already added locally; update its id to server id
            // (handled by store already via sendUserMessage, keep consistent)
          } else if (event.type === 'step_start') {
            const ai = event.ai_name as AIName
            store.setAIStatus(ai, 'thinking')

            const localId = `sse-${event.message_id}`
            aiMessageMap[ai] = localId
            aiContentMap[ai] = ''

            store.addAIMessage(localId, ai, event.role)

            const idx = stepCounter++
            stepIndex[ai] = idx
            store.setWorkflowSteps([
              ...store.workflowSteps,
              { id: String(idx), aiName: ai, role: event.role, status: 'active' },
            ])
          } else if (event.type === 'chunk') {
            const ai = event.ai_name as AIName
            aiContentMap[ai] = (aiContentMap[ai] || '') + event.content
            const localId = aiMessageMap[ai]
            if (localId) store.updateMessageContent(localId, aiContentMap[ai])
          } else if (event.type === 'step_done') {
            const ai = event.ai_name as AIName
            const localId = aiMessageMap[ai]
            if (localId) store.finalizeMessage(localId)
            store.setAIStatus(ai, 'done')
            const idx = stepIndex[ai]
            if (idx !== undefined) store.setWorkflowStepStatus(String(idx), 'done')
            store.incrementTokens(Math.ceil((aiContentMap[ai]?.length || 0) / 4))
          } else if (event.type === 'error') {
            store.addSystemMessage(`err-${Date.now()}`, event.content, true)
          }
        })
      } catch (err) {
        // AbortError is expected on stop
      } finally {
        abortRef.current = null
        store.setFlowRunning(false)
      }
    },
    [store]
  )

  const ensureConversation = useCallback(
    async (content: string): Promise<string | null> => {
      const { activeConversationId, conversations } = store
      // If we have an active conversation with a backend id (uuid format), use it
      if (activeConversationId && /^[0-9a-f-]{36}$/.test(activeConversationId)) {
        return activeConversationId
      }
      // Create new conversation
      try {
        const conv = await convApi.create(content.slice(0, 40), 'code_debug')
        store.addBackendConversation(conv.id, conv.title, conv.mode)
        return conv.id
      } catch (err) {
        console.error('Failed to create conversation:', err)
        return null
      }
    },
    [store]
  )

  return { runRealFlow, stopFlow, ensureConversation, isLoggedIn }
}
