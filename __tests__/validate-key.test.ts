/**
 * @jest-environment node
 */
import { validateKey } from '@/lib/providers/validate'

global.fetch = jest.fn()

const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>

beforeEach(() => {
  mockFetch.mockReset()
})

describe('validateKey', () => {
  it('returns valid:true for 200 response', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(true)
  })

  it('returns valid:false with error for 401', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{"error":"invalid"}', { status: 401 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-bad', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/金鑰無效/)
  })

  it('returns valid:false with error for 429', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 429 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/額度/)
  })

  it('returns valid:false on network error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network failure'))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/無法連線/)
  })

  it('handles gemini key-in-query-param style', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const result = await validateKey({ providerId: 'gemini', apiKey: 'AIza-test', model: 'gemini-2.0-flash' })
    expect(result.valid).toBe(true)
    const call = mockFetch.mock.calls[0]
    expect(call[0].toString()).toContain('key=AIza-test')
  })
})
