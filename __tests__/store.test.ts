import { act } from '@testing-library/react'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { DEMO_CONVERSATIONS } from '@/lib/simulation/responses'

beforeEach(() => {
  useWorkspaceStore.setState({
    conversations: DEMO_CONVERSATIONS,
    activeConversationId: DEMO_CONVERSATIONS[0].id,
    aiStatuses: { ChatGPT: 'idle', Claude: 'idle', Gemini: 'idle', DeepSeek: 'idle', System: 'idle' },
    workflowSteps: [],
    tokenUsage: 0,
    tokenLimit: 10000,
    isFlowRunning: false,
  })
})

describe('sendUserMessage', () => {
  it('adds a user message to the active conversation', () => {
    act(() => useWorkspaceStore.getState().sendUserMessage('test message'))
    const state = useWorkspaceStore.getState()
    const conv = state.conversations.find((c) => c.id === state.activeConversationId)!
    const last = conv.messages[conv.messages.length - 1]
    expect(last.type).toBe('user')
    expect(last.content).toBe('test message')
    expect(last.isStreaming).toBe(false)
  })
})

describe('addAIMessage', () => {
  it('adds an AI message with isStreaming true', () => {
    act(() => useWorkspaceStore.getState().addAIMessage('msg-1', 'Claude', 'Refactor'))
    const state = useWorkspaceStore.getState()
    const conv = state.conversations.find((c) => c.id === state.activeConversationId)!
    const msg = conv.messages.find((m) => m.id === 'msg-1')!
    expect(msg.type).toBe('ai')
    expect(msg.aiName).toBe('Claude')
    expect(msg.isStreaming).toBe(true)
  })
})

describe('updateMessageContent', () => {
  it('updates content of a specific message', () => {
    act(() => useWorkspaceStore.getState().addAIMessage('msg-2', 'ChatGPT', 'Analysis'))
    act(() => useWorkspaceStore.getState().updateMessageContent('msg-2', 'Hello world'))
    const state = useWorkspaceStore.getState()
    const conv = state.conversations.find((c) => c.id === state.activeConversationId)!
    const msg = conv.messages.find((m) => m.id === 'msg-2')!
    expect(msg.content).toBe('Hello world')
  })
})

describe('setAIStatus', () => {
  it('updates status for the named AI', () => {
    act(() => useWorkspaceStore.getState().setAIStatus('Claude', 'thinking'))
    expect(useWorkspaceStore.getState().aiStatuses.Claude).toBe('thinking')
  })
})

describe('incrementTokens', () => {
  it('adds to token usage', () => {
    act(() => useWorkspaceStore.getState().incrementTokens(500))
    expect(useWorkspaceStore.getState().tokenUsage).toBe(500)
  })

  it('does not exceed tokenLimit', () => {
    act(() => useWorkspaceStore.getState().incrementTokens(99999))
    expect(useWorkspaceStore.getState().tokenUsage).toBe(10000)
  })
})
