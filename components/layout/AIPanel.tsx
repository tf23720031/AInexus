'use client'

import { useWorkspaceStore } from '@/lib/store/workspace'
import { useTranslation } from '@/lib/i18n'
import { AI_CONFIGS, ONLINE_MEMBERS } from '@/lib/ai-config'
import { cn } from '@/lib/utils'
import { Check, Circle, Loader2 } from 'lucide-react'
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

export function AIPanel() {
  const { aiStatuses, workflowSteps, tokenUsage, tokenLimit } = useWorkspaceStore()
  const { t } = useTranslation()

  const aiEntries = Object.values(AI_CONFIGS).filter((a) => a.name !== 'System')
  const pct = Math.round((tokenUsage / tokenLimit) * 100)

  return (
    <aside className="flex flex-col w-72 border-l bg-background flex-shrink-0 overflow-y-auto">
      <SectionLabel label={t('panel.aiStatus')} />
      <div className="space-y-1 px-3">
        {aiEntries.map((ai) => {
          const status = aiStatuses[ai.name]
          return (
            <div
              key={ai.name}
              className="flex items-center gap-2 rounded-md px-2 py-2 bg-muted/40"
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0',
                  ai.bgClass
                )}
              >
                {ai.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium">{ai.name}</p>
                <p
                  className={cn(
                    'text-[10px]',
                    status === 'thinking' && 'text-amber-500',
                    status === 'done' && 'text-emerald-500',
                    status === 'idle' && 'text-muted-foreground'
                  )}
                >
                  {status === 'thinking' ? t('panel.thinking') : status === 'done' ? t('panel.done') : t('panel.idle')}
                </p>
              </div>
              {status === 'thinking' && (
                <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin flex-shrink-0" />
              )}
              {status === 'done' && (
                <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
              )}
            </div>
          )
        })}
      </div>

      <Separator className="mt-3" />

      <SectionLabel label={t('panel.workflowSteps')} />
      <div className="space-y-1 px-3">
        {workflowSteps.length === 0 ? (
          <p className="text-xs text-muted-foreground px-2 py-1">{t('panel.noWorkflow')}</p>
        ) : (
          workflowSteps.map((step, i) => (
            <div key={step.id} className="flex items-start gap-2 px-2 py-1.5">
              <div className="flex-shrink-0 mt-0.5">
                {step.status === 'done' && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                {step.status === 'active' && (
                  <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                )}
                {step.status === 'pending' && <Circle className="w-3.5 h-3.5 text-muted-foreground/40" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{step.aiName}</p>
                <p className="text-[10px] text-muted-foreground truncate">{step.role}</p>
              </div>
              <span className="ml-auto text-[10px] text-muted-foreground flex-shrink-0">
                {i + 1}
              </span>
            </div>
          ))
        )}
      </div>

      <Separator className="mt-3" />

      <SectionLabel label={t('panel.tokenUsage')} />
      <div className="px-4 py-2">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{tokenUsage.toLocaleString()} {t('panel.used')}</span>
          <span className="text-muted-foreground">{tokenLimit.toLocaleString()} {t('panel.limit')}</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground mt-1">{pct}{t('panel.usedPct')}</p>
      </div>

      <Separator className="mt-1" />

      <SectionLabel label={t('panel.onlineMembers')} />
      <div className="px-3 py-2 space-y-2">
        {ONLINE_MEMBERS.map((member) => (
          <div key={member.id} className="flex items-center gap-2">
            <div className="relative flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-[9px] font-bold">
                {member.initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-background" />
            </div>
            <span className="text-xs">{member.name}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
