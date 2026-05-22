import { BUILTIN_PROVIDERS } from '@/lib/providers/config'
import type { BuiltinProviderId } from '@/types'

interface ValidateInput {
  providerId: BuiltinProviderId
  apiKey: string
  model: string
  apiBaseUrl?: string
}

interface ValidateResult {
  valid: boolean
  error?: string
}

export async function validateKey(input: ValidateInput): Promise<ValidateResult> {
  const { providerId, apiKey, apiBaseUrl } = input

  const config = providerId !== 'custom' ? BUILTIN_PROVIDERS[providerId] : null
  const baseUrl = apiBaseUrl ?? config?.apiBaseUrl ?? ''
  const validatePath = config?.validatePath ?? '/v1/models'
  const url = `${baseUrl}${validatePath}`

  try {
    let response: Response

    if (providerId === 'gemini') {
      response = await fetch(`${url}?key=${encodeURIComponent(apiKey)}`)
    } else {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (providerId === 'claude') {
        headers['x-api-key'] = apiKey
        headers['anthropic-version'] = '2023-06-01'
      } else {
        headers['Authorization'] = `Bearer ${apiKey}`
      }
      response = await fetch(url, { headers })
    }

    if (response.ok) return { valid: true }

    if (response.status === 401 || response.status === 403) {
      return { valid: false, error: '金鑰無效或已撤銷，請確認後重試' }
    }
    if (response.status === 429) {
      return { valid: false, error: '額度不足或請求過於頻繁' }
    }
    return { valid: false, error: `驗證失敗（HTTP ${response.status}）` }
  } catch {
    return { valid: false, error: '無法連線到 API，請確認網路或 Base URL' }
  }
}
