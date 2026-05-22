import { Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyMemberStateProps {
  onAddAI: () => void
}

export function EmptyMemberState({ onAddAI }: EmptyMemberStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-6 text-center">
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <Bot className="w-5 h-5 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs font-medium text-foreground">尚未新增任何 AI</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          新增第一個 AI 開始對話
        </p>
      </div>
      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onAddAI}>
        + 新增 AI
      </Button>
    </div>
  )
}
