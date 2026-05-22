// lib/providers/config.ts
import type { BuiltinProviderId } from '@/types'

export interface BuiltinProviderConfig {
  id: BuiltinProviderId
  displayName: string
  models: string[]
  defaultModel: string
  apiKeyUrl: string
  docsUrl: string
  apiBaseUrl: string
  validatePath: string
  guideSteps: string[]
}

export const BUILTIN_PROVIDERS: Record<Exclude<BuiltinProviderId, 'custom'>, BuiltinProviderConfig> = {
  openai: {
    id: 'openai',
    displayName: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    defaultModel: 'gpt-4o',
    apiKeyUrl: 'https://platform.openai.com/api-keys',
    docsUrl: 'https://platform.openai.com/docs',
    apiBaseUrl: 'https://api.openai.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 platform.openai.com 並登入',
      '點選左側選單「API Keys」',
      '點「Create new secret key」並命名',
      '複製金鑰（只顯示一次），貼回下方',
    ],
  },
  claude: {
    id: 'claude',
    displayName: 'Claude',
    models: ['claude-opus-4-7', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001'],
    defaultModel: 'claude-opus-4-7',
    apiKeyUrl: 'https://console.anthropic.com/settings/keys',
    docsUrl: 'https://docs.anthropic.com',
    apiBaseUrl: 'https://api.anthropic.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.anthropic.com 並登入',
      '點選「Settings」→「API Keys」',
      '點「Create Key」並命名',
      '複製金鑰，貼回下方',
    ],
  },
  gemini: {
    id: 'gemini',
    displayName: 'Gemini',
    models: ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-pro'],
    defaultModel: 'gemini-2.0-flash',
    apiKeyUrl: 'https://aistudio.google.com/apikey',
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
    apiBaseUrl: 'https://generativelanguage.googleapis.com',
    validatePath: '/v1beta/models',
    guideSteps: [
      '前往 aistudio.google.com 並以 Google 帳號登入',
      '點選左側「Get API Key」→「Create API Key」',
      '選擇專案（或建立新專案）',
      '複製金鑰，貼回下方',
    ],
  },
  grok: {
    id: 'grok',
    displayName: 'Grok',
    models: ['grok-3', 'grok-3-mini', 'grok-2-1212'],
    defaultModel: 'grok-3',
    apiKeyUrl: 'https://console.x.ai',
    docsUrl: 'https://docs.x.ai',
    apiBaseUrl: 'https://api.x.ai',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.x.ai 並登入（需 X 帳號）',
      '點選「API Keys」→「Create API Key」',
      '複製金鑰，貼回下方',
    ],
  },
  mistral: {
    id: 'mistral',
    displayName: 'Mistral',
    models: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest'],
    defaultModel: 'mistral-large-latest',
    apiKeyUrl: 'https://console.mistral.ai/api-keys',
    docsUrl: 'https://docs.mistral.ai',
    apiBaseUrl: 'https://api.mistral.ai',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.mistral.ai 並登入',
      '點選「API Keys」→「Create new key」',
      '複製金鑰，貼回下方',
    ],
  },
  deepseek: {
    id: 'deepseek',
    displayName: 'DeepSeek',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
    apiKeyUrl: 'https://platform.deepseek.com/api_keys',
    docsUrl: 'https://platform.deepseek.com/docs',
    apiBaseUrl: 'https://api.deepseek.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 platform.deepseek.com 並登入',
      '點選「API Keys」→「Create API Key」',
      '複製金鑰，貼回下方',
    ],
  },
}
