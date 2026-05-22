'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useProvidersStore } from '@/lib/store/providers'
import { ProviderLogo } from '@/components/providers/ProviderLogo'
import { EmptyMemberState } from '@/components/providers/EmptyMemberState'
import { AddAIModal } from '@/components/providers/AddAIModal'
import { Separator } from '@/components/ui/separator'

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="px-4 pt-4 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function MemberList() {
  const { providers } = useProvidersStore()
  const [showAddAI, setShowAddAI] = useState(false)

  return (
    <>
      <aside className="flex flex-col w-60 flex-shrink-0 bg-[var(--member-bg)] border-l border-border overflow-y-auto">
        <SectionLabel label="成員" />
        {/* Current user */}
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
            <div className="relative flex-shrink-0">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
                我
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-[var(--member-bg)]" />
            </div>
            <span className="text-sm font-medium">你</span>
          </div>
        </div>

        <Separator className="bg-border" />

        {providers.length === 0 ? (
          <EmptyMemberState onAddAI={() => setShowAddAI(true)} />
        ) : (
          <>
            <SectionLabel label="AI 成員" />
            <div className="px-3 space-y-0.5 pb-2">
              {providers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-accent transition-colors"
                >
                  <div className="relative flex-shrink-0">
                    <ProviderLogo providerId={p.providerId} size={24} />
                    {p.status === 'validating' ? (
                      <Loader2 className="absolute -bottom-1 -right-1 w-3 h-3 text-amber-500 animate-spin" />
                    ) : (
                      <span
                        className={cn(
                          'absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-1 ring-[var(--member-bg)]',
                          p.status === 'online' && 'bg-emerald-500',
                          p.status === 'validating' && 'bg-amber-500',
                          (p.status === 'offline' || p.status === 'error') && 'bg-muted-foreground/40'
                        )}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.displayName}</p>
                    <p className={cn(
                      'text-[10px] truncate',
                      p.status === 'online' && 'text-emerald-500',
                      p.status === 'validating' && 'text-amber-500',
                      p.status === 'error' && 'text-destructive',
                      p.status === 'offline' && 'text-muted-foreground'
                    )}>
                      {p.status === 'online' && '在線'}
                      {p.status === 'offline' && '離線'}
                      {p.status === 'validating' && '驗證中…'}
                      {p.status === 'error' && (p.errorMessage ?? '連線錯誤')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-3 pb-3">
              <button
                onClick={() => setShowAddAI(true)}
                className="w-full text-xs text-muted-foreground hover:text-foreground text-left px-2 py-1.5 rounded-md hover:bg-accent transition-colors"
              >
                + 新增 AI
              </button>
            </div>
          </>
        )}
      </aside>

      {showAddAI && <AddAIModal onClose={() => setShowAddAI(false)} />}
    </>
  )
}
