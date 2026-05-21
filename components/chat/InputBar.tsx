'use client'

import { useState, useRef } from 'react'
import { Send, Paperclip, Square } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface Props {
  onSend: (content: string) => void
  onStop?: () => void
  disabled?: boolean
  isStreaming?: boolean
}

export function InputBar({ onSend, onStop, disabled, isStreaming }: Props) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { t } = useTranslation()

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  return (
    <div className="border-t bg-background px-4 py-3">
      <div className="flex items-end gap-2 rounded-xl border bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              className="mb-1 flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              <Paperclip className="w-4 h-4" />
            </TooltipTrigger>
            <TooltipContent>{t('chat.fileAttachSoon')}</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={isStreaming ? t('chat.generating') : t('chat.placeholder')}
          disabled={disabled && !isStreaming}
          className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50 py-1"
          style={{ minHeight: '24px', maxHeight: '160px' }}
        />

        {isStreaming ? (
          <Button
            size="sm"
            variant="destructive"
            onClick={onStop}
            className="mb-0.5 flex-shrink-0 h-8 w-8 p-0"
            title={t('chat.stop')}
          >
            <Square className="w-3 h-3 fill-current" />
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={handleSend}
            disabled={!value.trim() || disabled}
            className="mb-0.5 flex-shrink-0 h-8 w-8 p-0"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        {t('chat.disclaimer')}
      </p>
    </div>
  )
}
