import { create } from 'zustand'
import type { AIName, AIStatus, Conversation, Message, WorkflowStep } from '@/types'
import type { Language } from '@/lib/i18n'
import { getDemoConversations } from '@/lib/simulation/responses'

interface WorkspaceStore {
  conversations: Conversation[]
  activeConversationId: string | null
  aiStatuses: Record<AIName, AIStatus>
  workflowSteps: WorkflowStep[]
  tokenUsage: number
  tokenLimit: number
  isFlowRunning: boolean
  language: Language
  setLanguage: (lang: Language) => void

  setActiveConversation: (id: string) => void
  sendUserMessage: (content: string) => void
  addAIMessage: (id: string, aiName: AIName, role: string) => void
  updateMessageContent: (messageId: string, content: string) => void
  finalizeMessage: (messageId: string) => void
  setAIStatus: (name: AIName, status: AIStatus) => void
  setWorkflowSteps: (steps: WorkflowStep[]) => void
  setWorkflowStepStatus: (stepId: string, status: WorkflowStep['status']) => void
  incrementTokens: (amount: number) => void
  setFlowRunning: (running: boolean) => void

  addSystemMessage: (id: string, content: string, isError?: boolean) => void

  // Real backend support
  addBackendConversation: (id: string, title: string, mode: string) => void
  loadBackendConversations: (convs: Array<{ id: string; title: string; mode: string; messages: Message[] }>) => void
  invalidateMessagesAfter: (convId: string, timestamp: number) => void
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  conversations: getDemoConversations('zh'),
  activeConversationId: getDemoConversations('zh')[0].id,
  aiStatuses: {
    ChatGPT: 'idle',
    Claude: 'idle',
    Gemini: 'idle',
    DeepSeek: 'idle',
    System: 'idle',
  },
  workflowSteps: [],
  tokenUsage: 0,
  tokenLimit: 10000,
  isFlowRunning: false,
  language: 'zh' as Language,

  setLanguage: (lang) =>
    set(() => ({
      language: lang,
      conversations: getDemoConversations(lang),
      activeConversationId: getDemoConversations(lang)[0].id,
    })),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  sendUserMessage: (content) => {
    const { activeConversationId } = get()
    const message: Message = {
      id: `u-${Date.now()}`,
      type: 'user',
      content,
      timestamp: Date.now(),
      isStreaming: false,
    }
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeConversationId ? { ...c, messages: [...c.messages, message] } : c
      ),
    }))
  },

  addAIMessage: (id, aiName, role) => {
    const { activeConversationId } = get()
    const message: Message = {
      id,
      type: 'ai',
      aiName,
      aiRole: role,
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    }
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeConversationId ? { ...c, messages: [...c.messages, message] } : c
      ),
    }))
  },

  updateMessageContent: (messageId, content) => {
    const { activeConversationId } = get()
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeConversationId
          ? {
              ...c,
              messages: c.messages.map((m) => (m.id === messageId ? { ...m, content } : m)),
            }
          : c
      ),
    }))
  },

  finalizeMessage: (messageId) => {
    const { activeConversationId } = get()
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeConversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, isStreaming: false } : m
              ),
            }
          : c
      ),
    }))
  },

  addSystemMessage: (id, content, isError = false) => {
    const { activeConversationId } = get()
    const message: Message = {
      id,
      type: 'system',
      content,
      timestamp: Date.now(),
      isStreaming: false,
      isError,
    }
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeConversationId ? { ...c, messages: [...c.messages, message] } : c
      ),
    }))
  },

  setAIStatus: (name, status) =>
    set((state) => ({ aiStatuses: { ...state.aiStatuses, [name]: status } })),

  setWorkflowSteps: (steps) => set({ workflowSteps: steps }),

  setWorkflowStepStatus: (stepId, status) =>
    set((state) => ({
      workflowSteps: state.workflowSteps.map((s) => (s.id === stepId ? { ...s, status } : s)),
    })),

  incrementTokens: (amount) =>
    set((state) => ({
      tokenUsage: Math.min(state.tokenUsage + amount, state.tokenLimit),
    })),

  setFlowRunning: (running) => set({ isFlowRunning: running }),

  addBackendConversation: (id, title, mode) => {
    const newConv: Conversation = {
      id,
      title,
      mode: mode as Conversation['mode'],
      messages: [],
      preview: '',
    }
    set((state) => ({
      conversations: [newConv, ...state.conversations],
      activeConversationId: id,
    }))
  },

  loadBackendConversations: (convs) => {
    const mapped: Conversation[] = convs.map((c) => ({
      id: c.id,
      title: c.title,
      mode: c.mode as Conversation['mode'],
      messages: c.messages,
      preview: c.messages.at(-1)?.content.slice(0, 50) ?? '',
    }))
    set({
      conversations: mapped,
      activeConversationId: mapped[0]?.id ?? null,
    })
  },

  invalidateMessagesAfter: (convId, timestamp) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: c.messages.filter((m) => m.timestamp <= timestamp),
            }
          : c
      ),
    }))
  },
}))
