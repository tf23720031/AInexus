'use client'

import { useEffect, useRef } from 'react'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useTranslation } from '@/lib/i18n'
import { useAIFlow } from '@/hooks/useAIFlow'
import { MessageBubble } from './MessageBubble'
import { InputBar } from './InputBar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Layers } from 'lucide-react'

export function ChatArea() {
  const { conversations, activeConversationId, isFlowRunning, sendUserMessage } =
    useWorkspaceStore()
  const { t } = useTranslation()
  const { runFlow, stopFlow } = useAIFlow()
  const bottomRef = useRef<HTMLDivElement>(null)

  const conversation = conversations.find((c) => c.id === activeConversationId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation?.messages.length])

  const handleSend = (content: string) => {
    sendUserMessage(content)
    runFlow(content)
  }

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
        <Layers className="w-10 h-10 opacity-20" />
        <p className="text-sm">{t('chat.empty')}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold text-sm">{conversation.title}</h2>
        <p className="text-xs text-muted-foreground capitalize">
          {t(`chat.mode.${conversation.mode}`)}
        </p>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="py-4 space-y-4">
          {conversation.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <InputBar
        onSend={handleSend}
        onStop={stopFlow}
        disabled={isFlowRunning}
        isStreaming={isFlowRunning}
      />
    </div>
  )
}
