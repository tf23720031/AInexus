'use client'

import { useRouter } from 'next/navigation'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'
import { useTranslation } from '@/lib/i18n'
import { AI_CONFIGS, ONLINE_MEMBERS } from '@/lib/ai-config'
import { conversations as convApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import {
  Plus,
  MessageSquare,
  GitBranch,
  Users,
  Settings,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="px-3 pt-4 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function Sidebar() {
  const { conversations, activeConversationId, aiStatuses, setActiveConversation, addBackendConversation } =
    useWorkspaceStore()
  const { isLoggedIn } = useAuthStore()
  const { t } = useTranslation()
  const router = useRouter()

  const aiEntries = Object.values(AI_CONFIGS)

  const handleNewChat = async () => {
    if (isLoggedIn) {
      try {
        const conv = await convApi.create('New Conversation', 'code_debug')
        addBackendConversation(conv.id, conv.title, conv.mode)
      } catch {
        // fallback: just add a local conversation
        addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
      }
    } else {
      addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
    }
  }

  return (
    <aside className="flex flex-col w-60 border-r bg-background flex-shrink-0">
      <div className="p-3 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2 h-8"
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

        <Separator className="my-2" />

        <SectionHeader label={t('sidebar.aiProviders')} />
        <div className="space-y-0.5 px-2">
          {aiEntries.map((ai) => {
            const status = aiStatuses[ai.name]
            return (
              <div
                key={ai.name}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent transition-colors"
              >
                <div
                  className={cn(
                    'w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0',
                    ai.bgClass
                  )}
                >
                  {ai.initials}
                </div>
                <span className="text-sm flex-1 truncate">{ai.name}</span>
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full flex-shrink-0',
                    status === 'thinking' && 'bg-amber-500 animate-pulse',
                    status === 'done' && 'bg-emerald-500',
                    status === 'idle' && 'bg-muted-foreground/40'
                  )}
                />
              </div>
            )
          })}
        </div>

        <Separator className="my-2" />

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

        <Separator className="my-2" />

        <SectionHeader label={t('sidebar.groups')} />
        <div className="px-2">
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent cursor-pointer transition-colors">
            <Users className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
            <span className="text-sm flex-1">{t('sidebar.groups.devTeam')}</span>
            <div className="flex -space-x-1">
              {ONLINE_MEMBERS.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="w-4 h-4 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-[7px] font-bold ring-1 ring-background"
                >
                  {m.initials[0]}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="h-4" />
      </ScrollArea>

      <div className="p-3 border-t flex-shrink-0">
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
  )
}
