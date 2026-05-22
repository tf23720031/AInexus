'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { AIName } from '@/types'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'
import { useProvidersStore } from '@/lib/store/providers'
import { useTranslation } from '@/lib/i18n'
import { conversations as convApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Plus, MessageSquare, GitBranch, Settings, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { ProviderLogo } from '@/components/providers/ProviderLogo'
import { AddAIModal } from '@/components/providers/AddAIModal'

function SectionHeader({ label, action }: { label: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-3 pt-4 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {action}
    </div>
  )
}

export function ChannelSidebar() {
  const { conversations, activeConversationId, setActiveConversation, addBackendConversation, loadBackendConversations } =
    useWorkspaceStore()
  const { isLoggedIn } = useAuthStore()
  const { providers } = useProvidersStore()
  const { t } = useTranslation()
  const router = useRouter()
  const [showAddAI, setShowAddAI] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) return
    convApi.list().then((convs) => {
      if (convs.length > 0) {
        loadBackendConversations(
          convs.map((c) => ({
            id: c.id,
            title: c.title,
            mode: c.mode,
            messages: c.messages.map((m) => ({
              id: m.id,
              type: m.type as 'user' | 'ai',
              aiName: m.ai_name as AIName | undefined,
              aiRole: m.ai_role,
              content: m.content,
              timestamp: m.timestamp,
              isStreaming: false,
            })),
          }))
        )
      }
    }).catch(console.error)
  }, [isLoggedIn, loadBackendConversations])

  const handleNewChat = async () => {
    if (isLoggedIn) {
      try {
        const conv = await convApi.create('New Conversation', 'code_debug')
        addBackendConversation(conv.id, conv.title, conv.mode)
      } catch {
        addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
      }
    } else {
      addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
    }
  }

  return (
    <>
      <aside className="flex flex-col w-60 flex-shrink-0 bg-[var(--sidebar-bg)] border-r border-border">
        <div className="p-3 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2 h-8 bg-transparent border-border"
            onClick={handleNewChat}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="text-sm">{t('sidebar.newChat')}</span>
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <SectionHeader label={t('sidebar.conversations')} />
          <nav className="space-y-0.5 px-2">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveConversation(conv.id)}
                className={cn(
                  'w-full flex flex-col items-start rounded-md px-2 py-2 text-left transition-colors hover:bg-accent',
                  activeConversationId === conv.id && 'bg-accent'
                )}
              >
                <div className="flex items-center gap-2 w-full">
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
                  <span className="text-sm font-medium truncate">{conv.title}</span>
                </div>
                <span className="text-xs text-muted-foreground truncate pl-5 w-full">
                  {conv.preview}
                </span>
              </button>
            ))}
          </nav>

          <Separator className="my-2 bg-border" />

          <SectionHeader
            label="AI 成員"
            action={
              <button
                onClick={() => setShowAddAI(true)}
                className="text-muted-foreground hover:text-foreground"
                title="新增 AI"
              >
                <Plus className="w-3 h-3" />
              </button>
            }
          />

          <div className="space-y-0.5 px-2">
            {providers.length === 0 ? (
              <button
                onClick={() => setShowAddAI(true)}
                className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                新增第一個 AI
              </button>
            ) : (
              providers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent transition-colors cursor-pointer"
                >
                  <ProviderLogo providerId={p.providerId} size={18} />
                  <span className="text-sm flex-1 truncate">{p.displayName}</span>
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full flex-shrink-0',
                      p.status === 'online' && 'bg-emerald-500',
                      p.status === 'validating' && 'bg-amber-500 animate-pulse',
                      (p.status === 'offline' || p.status === 'error') && 'bg-muted-foreground/40'
                    )}
                  />
                </div>
              ))
            )}
          </div>

          <Separator className="my-2 bg-border" />

          <SectionHeader label={t('sidebar.workflows')} />
          <div className="space-y-0.5 px-2">
            {[t('sidebar.workflows.pythonDebug'), t('sidebar.workflows.reportGen')].map((name) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent cursor-pointer transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
                <span className="text-sm flex-1 truncate">{name}</span>
                <ChevronRight className="w-3 h-3 text-muted-foreground" />
              </div>
            ))}
          </div>

          <div className="h-4" />
        </ScrollArea>

        <div className="p-3 border-t border-border flex-shrink-0">
          <button
            type="button"
            onClick={() => router.push('/settings')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>{t('sidebar.settings')}</span>
          </button>
        </div>
      </aside>

      {showAddAI && <AddAIModal onClose={() => setShowAddAI(false)} />}
    </>
  )
}
