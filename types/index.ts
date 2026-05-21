export type ConversationMode = 'code_debug' | 'report' | 'debate'

export type AIName = 'ChatGPT' | 'Claude' | 'Gemini' | 'DeepSeek' | 'System'

export type AIStatus = 'idle' | 'thinking' | 'done'

export type WorkflowStepStatus = 'pending' | 'active' | 'done'

export interface AIConfig {
  name: AIName
  role: string
  color: string
  bgColor: string
  initials: string
}

export interface Message {
  id: string
  type: 'user' | 'ai'
  aiName?: AIName
  aiRole?: string
  content: string
  timestamp: number
  isStreaming: boolean
}

export interface WorkflowStep {
  id: string
  aiName: AIName
  role: string
  status: WorkflowStepStatus
}

export interface Conversation {
  id: string
  title: string
  mode: ConversationMode
  messages: Message[]
  preview: string
}

export interface OnlineMember {
  id: string
  name: string
  initials: string
}

export interface AIResponse {
  aiName: AIName
  role: string
  content: string
}
