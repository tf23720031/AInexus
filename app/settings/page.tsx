'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/lib/i18n'
import { useAuthStore } from '@/lib/store/auth'
import { providers as provApi, type AIProviderOut } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Trash2, Plus, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const AI_NAMES = ['ChatGPT', 'Claude', 'Gemini', 'DeepSeek'] as const
type AIProviderName = (typeof AI_NAMES)[number] | 'custom'

const PROVIDER_MODELS: Record<string, string[]> = {
  ChatGPT: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  Claude: ['claude-haiku-4-5', 'claude-sonnet-4-5', 'claude-3-5-haiku-20241022', 'claude-3-5-sonnet-20241022'],
  Gemini: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'],
  DeepSeek: ['deepseek-chat', 'deepseek-reasoner'],
}

export default function SettingsPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const { isLoggedIn, hydrate } = useAuthStore()
  const [providerList, setProviderList] = useState<AIProviderOut[]>([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: 'ChatGPT' as AIProviderName, api_key: '', model: '', base_url: '' })
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!isLoggedIn) return
    provApi.list().then(setProviderList).catch(console.error)
  }, [isLoggedIn])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = await provApi.add(
        form.name,
        form.api_key,
        form.base_url || undefined,
        form.model || undefined
      )
      setProviderList((prev) => {
        const without = prev.filter((p) => p.name !== saved.name)
        return [...without, saved]
      })
      setSavedId(saved.id)
      setTimeout(() => setSavedId(null), 2000)
      setAdding(false)
      setForm({ name: 'ChatGPT', api_key: '', model: '', base_url: '' })
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    await provApi.delete(id)
    setProviderList((prev) => prev.filter((p) => p.id !== id))
  }

  const handleToggle = async (p: AIProviderOut) => {
    const updated = await provApi.update(p.id, { is_active: !p.is_active })
    setProviderList((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground text-sm">
          請先{' '}
          <button className="underline" onClick={() => router.push('/')}>
            登入
          </button>{' '}
          才能存取設定頁面
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push('/workspace')}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            {t('settings.backToChat')}
          </Button>
        </div>

        <div>
          <h1 className="text-2xl font-semibold">{t('settings.title')}</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('settings.apiKeys')}</CardTitle>
            <CardDescription>{t('settings.apiKeysDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {providerList.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-lg border px-4 py-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{p.name}</span>
                    {p.model && (
                      <span className="text-xs text-muted-foreground">({p.model})</span>
                    )}
                  </div>
                  {p.base_url && (
                    <p className="text-xs text-muted-foreground truncate">{p.base_url}</p>
                  )}
                </div>
                <Badge
                  variant={p.is_active ? 'default' : 'secondary'}
                  className="cursor-pointer select-none"
                  onClick={() => handleToggle(p)}
                >
                  {p.is_active ? t('settings.configured') : t('settings.notConfigured')}
                </Badge>
                {savedId === p.id && <Check className="w-4 h-4 text-emerald-500" />}
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {providerList.length === 0 && !adding && (
              <p className="text-sm text-muted-foreground text-center py-4">
                尚未設定任何 AI 提供者
              </p>
            )}

            {adding ? (
              <form onSubmit={handleAdd} className="space-y-3 rounded-lg border p-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium">{t('settings.provider')}</label>
                  <select
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value as AIProviderName, model: '' }))}
                  >
                    {AI_NAMES.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                    <option value="custom">Custom (OpenAI-compatible)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">{t('settings.apiKey')}</label>
                  <Input
                    type="password"
                    placeholder="sk-..."
                    value={form.api_key}
                    onChange={(e) => setForm((f) => ({ ...f, api_key: e.target.value }))}
                    required
                  />
                </div>

                {(PROVIDER_MODELS[form.name]?.length > 0) && (
                  <div className="space-y-1">
                    <label className="text-sm font-medium">{t('settings.model')}</label>
                    <select
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                      value={form.model}
                      onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                    >
                      <option value="">預設</option>
                      {(PROVIDER_MODELS[form.name] || []).map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                )}

                {form.name === 'custom' && (
                  <div className="space-y-1">
                    <label className="text-sm font-medium">{t('settings.baseUrl')}</label>
                    <Input
                      type="url"
                      placeholder="https://api.example.com/v1"
                      value={form.base_url}
                      onChange={(e) => setForm((f) => ({ ...f, base_url: e.target.value }))}
                    />
                  </div>
                )}

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>
                    取消
                  </Button>
                  <Button type="submit" size="sm" disabled={saving}>
                    {saving ? t('settings.saving') : t('settings.save')}
                  </Button>
                </div>
              </form>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={() => setAdding(true)}
              >
                <Plus className="w-4 h-4" />
                {t('settings.addProvider')}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
