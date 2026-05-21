'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Sun, Moon, Bell, Search, Layers, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTranslation } from '@/lib/i18n'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'

export function TopBar() {
  const { theme, setTheme } = useTheme()
  const { t, language } = useTranslation()
  const setLanguage = useWorkspaceStore((s) => s.setLanguage)
  const { isLoggedIn, username, logout, hydrate } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const initials = username
    ? username.slice(0, 2).toUpperCase()
    : 'U'

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 flex-shrink-0">
      <div className="flex items-center gap-2 font-semibold">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary text-primary-foreground">
          <Layers className="w-4 h-4" />
        </div>
        <span className="text-sm">AI Nexus</span>
      </div>

      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder={t('topbar.search')}
            className="pl-8 h-8 text-sm bg-muted border-0 focus-visible:ring-1"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8 relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
        </Button>

        <Button
          variant="ghost"
          className="text-xs font-medium px-2 h-8"
          onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
        >
          {t('lang.toggle')}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        {isLoggedIn && (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleLogout} title="Logout">
            <LogOut className="w-4 h-4" />
          </Button>
        )}

        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-semibold cursor-pointer">
          {initials}
        </div>
      </div>
    </header>
  )
}
