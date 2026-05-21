import type { AIName } from '@/types'

export interface AIConfig {
  name: AIName
  initials: string
  bgClass: string
  textClass: string
  borderClass: string
}

export const AI_CONFIGS: Record<AIName, AIConfig> = {
  ChatGPT: {
    name: 'ChatGPT',
    initials: 'GP',
    bgClass: 'bg-orange-500',
    textClass: 'text-orange-600 dark:text-orange-400',
    borderClass: 'border-orange-200 dark:border-orange-800',
  },
  Claude: {
    name: 'Claude',
    initials: 'CL',
    bgClass: 'bg-purple-500',
    textClass: 'text-purple-600 dark:text-purple-400',
    borderClass: 'border-purple-200 dark:border-purple-800',
  },
  Gemini: {
    name: 'Gemini',
    initials: 'GM',
    bgClass: 'bg-blue-500',
    textClass: 'text-blue-600 dark:text-blue-400',
    borderClass: 'border-blue-200 dark:border-blue-800',
  },
  DeepSeek: {
    name: 'DeepSeek',
    initials: 'DS',
    bgClass: 'bg-emerald-500',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    borderClass: 'border-emerald-200 dark:border-emerald-800',
  },
  System: {
    name: 'System',
    initials: 'SY',
    bgClass: 'bg-amber-500',
    textClass: 'text-amber-600 dark:text-amber-400',
    borderClass: 'border-amber-200 dark:border-amber-800',
  },
}

export const ONLINE_MEMBERS = [
  { id: '1', name: 'Alex Chen', initials: 'AC' },
  { id: '2', name: 'Maria Torres', initials: 'MT' },
  { id: '3', name: 'Sam Park', initials: 'SP' },
]
