import { cn } from '@/lib/utils'
import type { BuiltinProviderId } from '@/types'

interface ProviderLogoProps {
  providerId: BuiltinProviderId
  size?: number
  className?: string
  name?: string
}

function OpenAILogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.032.067L9.94 19.95a4.5 4.5 0 0 1-6.34-1.648zm-1.174-9.946a4.5 4.5 0 0 1 2.35-1.98v5.714a.789.789 0 0 0 .389.681l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.426 8.358zm16.597 3.855l-5.833-3.387 2.02-1.168a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.714a.79.79 0 0 0-.412-.627zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.5 9.708V7.376a.077.077 0 0 1 .031-.066l4.839-2.797a4.5 4.5 0 0 1 6.656 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.537a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"/>
    </svg>
  )
}

function ClaudeLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#D97757"/>
      <path
        d="M8.5 16.5L12 7.5L15.5 16.5M10 13.5H14"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GeminiLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 2C12 2 14.5 9 22 12C14.5 15 12 22 12 22C12 22 9.5 15 2 12C9.5 9 12 2 12 2Z" fill="url(#gemini-grad)"/>
      <defs>
        <linearGradient id="gemini-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4"/>
          <stop offset="0.5" stopColor="#9B72CB"/>
          <stop offset="1" stopColor="#EA4335"/>
        </linearGradient>
      </defs>
    </svg>
  )
}

function GrokLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  )
}

function MistralLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="2" width="5" height="5" rx="0.5"/>
      <rect x="9.5" y="2" width="5" height="5" rx="0.5"/>
      <rect x="17" y="2" width="5" height="5" rx="0.5"/>
      <rect x="2" y="9.5" width="5" height="5" rx="0.5"/>
      <rect x="17" y="9.5" width="5" height="5" rx="0.5"/>
      <rect x="2" y="17" width="5" height="5" rx="0.5"/>
      <rect x="9.5" y="17" width="5" height="5" rx="0.5"/>
    </svg>
  )
}

function DeepSeekLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#4D6BFE"/>
      <path
        d="M7 14.5C7 14.5 8.5 17 12 17C15.5 17 17 14.5 17 14.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="9" cy="10.5" r="1.5" fill="white"/>
      <circle cx="15" cy="10.5" r="1.5" fill="white"/>
      <circle cx="9.7" cy="10" r="0.6" fill="#4D6BFE"/>
      <circle cx="15.7" cy="10" r="0.6" fill="#4D6BFE"/>
    </svg>
  )
}

function CustomLogo({ size, name }: { size: number; name?: string }) {
  const letter = name?.[0]?.toUpperCase() ?? '?'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill="#6366F1"/>
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="white"
        fontFamily="system-ui"
      >
        {letter}
      </text>
    </svg>
  )
}

export function ProviderLogo({ providerId, size = 24, className, name }: ProviderLogoProps) {
  const wrapperClass = cn('inline-flex items-center justify-center flex-shrink-0', className)

  const logo = (() => {
    switch (providerId) {
      case 'openai':
        return <OpenAILogo size={size} />
      case 'claude':
        return <ClaudeLogo size={size} />
      case 'gemini':
        return <GeminiLogo size={size} />
      case 'grok':
        return <GrokLogo size={size} />
      case 'mistral':
        return <MistralLogo size={size} />
      case 'deepseek':
        return <DeepSeekLogo size={size} />
      case 'custom':
      default:
        return <CustomLogo size={size} name={name} />
    }
  })()

  return <span className={wrapperClass}>{logo}</span>
}
