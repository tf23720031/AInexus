'use client'

import { useCallback } from 'react'
import type { ConversationMode } from '@/types'
import { getResponses, getWorkflowSteps } from '@/lib/simulation/responses'
import { streamText, detectMode, detectLanguage } from '@/lib/simulation/engine'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'
import { useRealAIFlow } from './useRealAIFlow'

export function useAIFlow() {
  const store = useWorkspaceStore()
  const { isLoggedIn } = useAuthStore()
  const { runRealFlow, stopFlow, ensureConversation } = useRealAIFlow()

  const resetStatuses = useCallback(() => {
    const names = ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek', 'System'] as const
    names.forEach((name) => store.setAIStatus(name, 'idle'))
  }, [store])

  const runSimulatedFlow = useCallback(
    async (userInput: string) => {
      if (store.isFlowRunning) return
      const mode: ConversationMode = detectMode(userInput)
      const lang = detectLanguage(userInput)
      const responses = getResponses(lang, mode)
      const steps = getWorkflowSteps(lang, mode)

      store.setFlowRunning(true)
      resetStatuses()

      store.setWorkflowSteps(
        steps.map((s, i) => ({
          id: String(i),
          aiName: s.aiName as import('@/types').AIName,
          role: s.role,
          status: 'pending' as const,
        }))
      )

      for (let i = 0; i < responses.length; i++) {
        const response = responses[i]
        const messageId = `ai-${Date.now()}-${i}`

        store.setAIStatus(response.aiName, 'thinking')
        store.setWorkflowStepStatus(String(i), 'active')
        store.addAIMessage(messageId, response.aiName, response.role)

        await new Promise<void>((resolve) => {
          streamText(
            response.content,
            (partial) => store.updateMessageContent(messageId, partial),
            () => {
              store.finalizeMessage(messageId)
              store.setAIStatus(response.aiName, 'done')
              store.setWorkflowStepStatus(String(i), 'done')
              store.incrementTokens(Math.ceil(response.content.length / 4))
              resolve()
            },
            16
          )
        })

        if (i < responses.length - 1) {
          await new Promise((r) => setTimeout(r, 500))
        }
      }

      store.setFlowRunning(false)
    },
    [store, resetStatuses]
  )

  const runFlow = useCallback(
    async (userInput: string) => {
      if (isLoggedIn) {
        const convId = await ensureConversation(userInput)
        if (convId) {
          await runRealFlow(userInput, convId)
        } else {
          await runSimulatedFlow(userInput)
        }
      } else {
        await runSimulatedFlow(userInput)
      }
    },
    [isLoggedIn, runRealFlow, ensureConversation, runSimulatedFlow]
  )

  return { runFlow, stopFlow }
}
