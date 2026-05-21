'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/lib/i18n'
import { useAuthStore } from '@/lib/store/auth'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { auth as authApi, conversations as convApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Layers } from 'lucide-react'

type FormMode = 'login' | 'register'

export default function LoginPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const { login: saveAuth, hydrate, isLoggedIn } = useAuthStore()
  const { loadBackendConversations } = useWorkspaceStore()
  const [mode, setMode] = useState<FormMode>('login')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (isLoggedIn) router.push('/workspace')
  }, [isLoggedIn, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const resp =
        mode === 'login'
          ? await authApi.login(email, password)
          : await authApi.register(email, username, password)

      saveAuth(resp.access_token, resp.user_id, resp.username)

      // Preload conversations
      try {
        const convs = await convApi.list()
        if (convs.length > 0) {
          loadBackendConversations(
            convs.map((c) => ({
              id: c.id,
              title: c.title,
              mode: c.mode,
              messages: c.messages.map((m) => ({
                id: m.id,
                type: m.type as 'user' | 'ai',
                aiName: m.ai_name as import('@/types').AIName | undefined,
                aiRole: m.ai_role,
                content: m.content,
                timestamp: m.timestamp,
                isStreaming: false,
              })),
            }))
          )
        }
      } catch {}

      router.push('/workspace')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('already') || msg.includes('taken')) {
        setError(t('login.error.emailExists'))
      } else if (msg.includes('Invalid') || msg.includes('401')) {
        setError(t('login.error.invalidCredentials'))
      } else {
        setError(t('login.error.generic'))
      }
    } finally {
      setLoading(false)
    }
  }

  const enterDemo = () => router.push('/workspace')

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
            <Layers className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Nexus</h1>
          <p className="text-sm text-muted-foreground">{t('login.subtitle')}</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-lg">
              {mode === 'login' ? t('login.signinTitle') : t('login.signupTitle')}
            </CardTitle>
            <CardDescription>
              {mode === 'login' ? t('login.signinDesc') : t('login.signupDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  {t('login.email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t('login.emailPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {mode === 'register' && (
                <div className="space-y-2">
                  <label htmlFor="username" className="text-sm font-medium">
                    {t('login.username')}
                  </label>
                  <Input
                    id="username"
                    type="text"
                    placeholder={t('login.usernamePlaceholder')}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  {t('login.password')}
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? mode === 'login'
                    ? t('login.loggingIn')
                    : t('login.signingUp')
                  : mode === 'login'
                    ? t('login.signinBtn')
                    : t('login.signupBtn')}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              {mode === 'login' ? t('login.noAccount') : t('login.hasAccount')}{' '}
              <button
                className="underline underline-offset-4 hover:text-primary"
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login')
                  setError('')
                }}
              >
                {mode === 'login' ? t('login.signup') : t('login.signin')}
              </button>
            </p>

            <div className="mt-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">{t('login.demoMode')}</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <Button
              variant="outline"
              className="mt-3 w-full"
              onClick={enterDemo}
              type="button"
            >
              {t('login.demoBtn')}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
