import { act } from '@testing-library/react'
import { useProvidersStore } from '@/lib/store/providers'

const MOCK_PROVIDER = {
  id: 'test-id',
  providerId: 'openai' as const,
  displayName: 'OpenAI',
  model: 'gpt-4o',
  apiKey: 'sk-test',
  status: 'offline' as const,
}

beforeEach(() => {
  useProvidersStore.setState({ providers: [] })
})

describe('addProvider', () => {
  it('adds a provider to the list', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    expect(useProvidersStore.getState().providers).toHaveLength(1)
    expect(useProvidersStore.getState().providers[0].id).toBe('test-id')
  })
})

describe('removeProvider', () => {
  it('removes a provider by id', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().removeProvider('test-id'))
    expect(useProvidersStore.getState().providers).toHaveLength(0)
  })
})

describe('updateProviderStatus', () => {
  it('sets status and clears errorMessage on online', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().updateProviderStatus('test-id', 'online'))
    const p = useProvidersStore.getState().providers[0]
    expect(p.status).toBe('online')
    expect(p.errorMessage).toBeUndefined()
  })

  it('sets status and errorMessage on error', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().updateProviderStatus('test-id', 'error', 'Invalid key'))
    const p = useProvidersStore.getState().providers[0]
    expect(p.status).toBe('error')
    expect(p.errorMessage).toBe('Invalid key')
  })
})

describe('getOnlineProviders', () => {
  it('returns only online providers', () => {
    act(() => {
      useProvidersStore.getState().addProvider({ ...MOCK_PROVIDER, id: 'a', status: 'online' })
      useProvidersStore.getState().addProvider({ ...MOCK_PROVIDER, id: 'b', status: 'offline' })
    })
    expect(useProvidersStore.getState().getOnlineProviders()).toHaveLength(1)
  })
})
