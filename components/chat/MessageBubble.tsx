'use client'

import Link from 'next/link'
import type { Message } from '@/types'
import { AI_CONFIGS } from '@/lib/ai-config'
import { cn } from '@/lib/utils'
import { AlertTriangle, Info } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Props {
  message: Message
}

function UserBubble({ content }: { content: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[70%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5 text-sm">
        {content}
      </div>
    </div>
  )
}

function AIBubble({ message }: { message: Message }) {
  const config = message.aiName ? AI_CONFIGS[message.aiName] : null

  return (
    <div className="flex gap-3">
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold',
          config?.bgClass ?? 'bg-muted'
        )}
      >
        {config?.initials ?? 'AI'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={cn('text-xs font-semibold', config?.textClass)}>
            {message.aiName}
          </span>
          {message.aiRole && (
            <span className="text-xs text-muted-foreground">{message.aiRole}</span>
          )}
          {message.isStreaming && (
            <span className="inline-flex gap-0.5">
              <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
              <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
              <span className="w-1 h-1 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
            </span>
          )}
        </div>
        <div
          className={cn(
            'rounded-2xl rounded-tl-sm border px-4 py-2.5 text-sm bg-card',
            config?.borderClass
          )}
        >
          <div className="max-w-none break-words">
            <ReactMarkdown>{message.content || ' '}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  )
}

function SystemBubble({ message }: { message: Message }) {
  return (
    <div className="flex justify-center my-1">
      <div
        className={cn(
          'flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm max-w-lg',
          message.isError
            ? 'border-destructive/40 bg-destructive/5 text-destructive'
            : 'border-muted bg-muted/40 text-muted-foreground'
        )}
      >
        {message.isError ? (
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        ) : (
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
        )}
        <div className="space-y-1">
          <p>{message.content}</p>
          {message.isError && (
            <Link href="/settings" className="underline text-xs font-medium">
              前往 API 設定 →
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export function MessageBubble({ message }: Props) {
  if (message.type === 'user') return <UserBubble content={message.content} />
  if (message.type === 'system') return <SystemBubble message={message} />
  return <AIBubble message={message} />
}
