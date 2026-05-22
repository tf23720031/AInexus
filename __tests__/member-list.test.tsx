import { render, screen } from '@testing-library/react'
import { MemberList } from '@/components/layout/MemberList'
import { useProvidersStore } from '@/lib/store/providers'

jest.mock('@/lib/store/providers')
jest.mock('@/components/providers/AddAIModal', () => ({
  AddAIModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="add-ai-modal">
      <button onClick={onClose}>Close</button>
    </div>
  ),
}))
jest.mock('@/components/providers/ProviderLogo', () => ({
  ProviderLogo: ({ providerId }: { providerId: string }) => (
    <span data-testid={`logo-${providerId}`} />
  ),
}))
jest.mock('@/components/providers/EmptyMemberState', () => ({
  EmptyMemberState: ({ onAddAI }: { onAddAI: () => void }) => (
    <div data-testid="empty-state">
      <p>尚未新增任何 AI</p>
      <button onClick={onAddAI}>新增 AI</button>
    </div>
  ),
}))

const mockUseProvidersStore = useProvidersStore as jest.MockedFunction<typeof useProvidersStore>

describe('MemberList', () => {
  it('shows empty state when no providers configured', () => {
    mockUseProvidersStore.mockReturnValue({ providers: [] } as any)
    render(<MemberList />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    expect(screen.getByText('尚未新增任何 AI')).toBeInTheDocument()
    expect(screen.queryByText('AI 成員')).not.toBeInTheDocument()
  })

  it('shows AI members section when providers exist', () => {
    mockUseProvidersStore.mockReturnValue({
      providers: [{
        id: '1',
        providerId: 'openai',
        displayName: 'OpenAI',
        model: 'gpt-4o',
        apiKey: 'sk-test',
        status: 'online',
      }],
    } as any)
    render(<MemberList />)
    expect(screen.getByText('OpenAI')).toBeInTheDocument()
    expect(screen.getByText('AI 成員')).toBeInTheDocument()
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument()
  })

  it('always shows the user section', () => {
    mockUseProvidersStore.mockReturnValue({ providers: [] } as any)
    render(<MemberList />)
    expect(screen.getByText('成員')).toBeInTheDocument()
  })
})
