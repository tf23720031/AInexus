'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function IconRail() {
  const { theme, setTheme } = useTheme()

  return (
    <aside className="flex flex-col items-center w-14 flex-shrink-0 py-3 gap-3 bg-[var(--rail-bg)] border-r border-border">
      {/* App logo */}
      <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm select-none">
        AN
      </div>

      <div className="flex-1" />

      {/* Theme toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className={cn(
          'w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
          'text-muted-foreground hover:text-foreground hover:bg-accent'
        )}
        title="切換主題"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* User avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
        我
      </div>
    </aside>
  )
}
