'use client'

import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Loader2, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProviderLogo } from './ProviderLogo'
import { APIKeyGuide } from './APIKeyGuide'
import { BUILTIN_PROVIDERS } from '@/lib/providers/config'
import { useProvidersStore } from '@/lib/store/providers'
import type { BuiltinProviderId, ConfiguredProvider } from '@/types'

const PROVIDER_IDS: BuiltinProviderId[] = ['openai', 'claude', 'gemini', 'grok', 'mistral', 'deepseek', 'custom']

type Step = 'choose' | 'guide' | 'input'
type ValidateState = 'idle' | 'loading' | 'success' | 'error'

interface AddAIModalProps {
  onClose: () => void
}

export function AddAIModal({ onClose }: AddAIModalProps) {
  const { addProvider, updateProviderStatus } = useProvidersStore()
  const [step, setStep] = useState<Step>('choose')
  const [selectedId, setSelectedId] = useState<BuiltinProviderId | null>(null)
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [model, setModel] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [apiBaseUrl, setApiBaseUrl] = useState('')
  const [validateState, setValidateState] = useState<ValidateState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const builtinConfig = selectedId && selectedId !== 'custom' ? BUILTIN_PROVIDERS[selectedId] : null

  function handleChoose(id: BuiltinProviderId) {
    setSelectedId(id)
    setModel(id !== 'custom' ? BUILTIN_PROVIDERS[id].defaultModel : '')
    setDisplayName(id !== 'custom' ? BUILTIN_PROVIDERS[id].displayName : '')
    setStep('guide')
  }

  async function handleValidateAndAdd() {
    if (!selectedId || !apiKey.trim()) return
    setValidateState('loading')
    setErrorMsg('')

    const id = crypto.randomUUID()
    const provider: ConfiguredProvider = {
      id,
      providerId: selectedId,
      displayName: displayName || (builtinConfig?.displayName ?? 'Custom AI'),
      model: model || 'unknown',
      apiKey: apiKey.trim(),
      apiBaseUrl: selectedId === 'custom' ? apiBaseUrl.trim() : undefined,
      status: 'validating',
    }

    addProvider(provider)

    try {
      const res = await fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: selectedId,
          apiKey: apiKey.trim(),
          model,
          apiBaseUrl: selectedId === 'custom' ? apiBaseUrl.trim() : undefined,
        }),
      })
      const data = await res.json() as { valid: boolean; error?: string }

      if (data.valid) {
        updateProviderStatus(id, 'online')
        setValidateState('success')
        setTimeout(onClose, 1000)
      } else {
        updateProviderStatus(id, 'error', data.error)
        setValidateState('error')
        setErrorMsg(data.error ?? '驗證失敗')
      }
    } catch {
      updateProviderStatus(id, 'error', '無法連線')
      setValidateState('error')
      setErrorMsg('無法連線，請確認網路')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-card border shadow-xl p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step !== 'choose' && (
              <button
                onClick={() => setStep(step === 'input' ? 'guide' : 'choose')}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-semibold text-sm">
              {step === 'choose' && '選擇 AI Provider'}
              {step === 'guide' && 'API Key 取得教學'}
              {step === 'input' && `設定 ${displayName}`}
            </h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Choose */}
        {step === 'choose' && (
          <div className="grid grid-cols-3 gap-2">
            {PROVIDER_IDS.map((id) => {
              const name = id !== 'custom' ? BUILTIN_PROVIDERS[id].displayName : '自訂 AI'
              return (
                <button
                  key={id}
                  onClick={() => handleChoose(id)}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-lg border hover:bg-accent transition-colors"
                >
                  <ProviderLogo providerId={id} size={28} />
                  <span className="text-[11px] font-medium">{name}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Step 2: Guide */}
        {step === 'guide' && selectedId && (
          <APIKeyGuide
            providerId={selectedId}
            onSkip={() => setStep('input')}
            onBack={() => setStep('choose')}
          />
        )}

        {/* Step 3: Input */}
        {step === 'input' && selectedId && (
          <div className="space-y-3">
            {selectedId === 'custom' && (
              <div>
                <label className="text-xs font-medium text-muted-foreground">API Base URL</label>
                <Input
                  className="mt-1 h-8 text-sm"
                  placeholder="https://your-api.com"
                  value={apiBaseUrl}
                  onChange={(e) => setApiBaseUrl(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-muted-foreground">API Key</label>
              <div className="relative mt-1">
                <Input
                  className="h-8 text-sm pr-8"
                  type={showKey ? 'text' : 'password'}
                  placeholder={selectedId === 'openai' ? 'sk-...' : selectedId === 'claude' ? 'sk-ant-...' : 'API Key'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">模型</label>
              {builtinConfig ? (
                <select
                  className="mt-1 w-full h-8 text-sm px-2 rounded-md border bg-background text-foreground"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {builtinConfig.models.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              ) : (
                <Input
                  className="mt-1 h-8 text-sm"
                  placeholder="模型名稱"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">顯示名稱（選填）</label>
              <Input
                className="mt-1 h-8 text-sm"
                placeholder={displayName}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <Button
              className="w-full h-8 text-sm"
              onClick={handleValidateAndAdd}
              disabled={!apiKey.trim() || validateState === 'loading' || validateState === 'success'}
            >
              {validateState === 'loading' && <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />}
              {validateState === 'success' && <Check className="w-3.5 h-3.5 mr-2 text-emerald-400" />}
              {validateState === 'idle' && '驗證並新增'}
              {validateState === 'loading' && '驗證中…'}
              {validateState === 'success' && '驗證成功！'}
              {validateState === 'error' && '重新驗證'}
            </Button>

            {validateState === 'error' && (
              <p className="text-xs text-destructive text-center">{errorMsg}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
