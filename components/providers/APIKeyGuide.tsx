import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BUILTIN_PROVIDERS } from '@/lib/providers/config'
import { ProviderLogo } from './ProviderLogo'
import type { BuiltinProviderId } from '@/types'

interface APIKeyGuideProps {
  providerId: BuiltinProviderId
  onSkip: () => void
  onBack: () => void
}

export function APIKeyGuide({ providerId, onSkip, onBack }: APIKeyGuideProps) {
  if (providerId === 'custom') {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          自訂 AI 需提供 API Base URL 與 API Key。請參考該服務的官方文件。
        </p>
        <Button className="w-full" onClick={onSkip}>
          我已準備好，輸入設定 →
        </Button>
      </div>
    )
  }

  const config = BUILTIN_PROVIDERS[providerId]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ProviderLogo providerId={providerId} size={20} />
        <h3 className="font-semibold text-sm">取得 {config.displayName} API Key</h3>
      </div>

      <ol className="space-y-2">
        {config.guideSteps.map((step, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-muted text-muted-foreground text-[11px] flex items-center justify-center font-semibold">
              {i + 1}
            </span>
            <span className="text-foreground/80">{step}</span>
          </li>
        ))}
      </ol>

      <Button
        variant="outline"
        className="w-full gap-2"
        onClick={() => window.open(config.apiKeyUrl, '_blank', 'noopener,noreferrer')}
      >
        <ExternalLink className="w-3.5 h-3.5" />
        開啟 {config.displayName} 官方網站
      </Button>

      <Button className="w-full" onClick={onSkip}>
        我已有 API Key，直接輸入 →
      </Button>
    </div>
  )
}
