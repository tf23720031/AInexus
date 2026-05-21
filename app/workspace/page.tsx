import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { AIPanel } from '@/components/layout/AIPanel'
import { ChatArea } from '@/components/chat/ChatArea'

export default function WorkspacePage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex flex-1 min-w-0 min-h-0">
          <ChatArea />
        </main>
        <AIPanel />
      </div>
    </div>
  )
}
