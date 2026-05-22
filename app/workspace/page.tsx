'use client'

import { useEffect } from 'react'
import { IconRail } from '@/components/layout/IconRail'
import { ChannelSidebar } from '@/components/layout/ChannelSidebar'
import { MemberList } from '@/components/layout/MemberList'
import { ChatArea } from '@/components/chat/ChatArea'
import { useProvidersStore } from '@/lib/store/providers'

export default function WorkspacePage() {
  const { hydrate } = useProvidersStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <div className="flex h-screen bg-[var(--chat-bg)]">
      <IconRail />
      <ChannelSidebar />
      <main className="flex flex-1 min-w-0 min-h-0">
        <ChatArea />
      </main>
      <MemberList />
    </div>
  )
}
