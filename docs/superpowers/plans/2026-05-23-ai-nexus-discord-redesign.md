# AI Nexus Discord-like UI Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign AI Nexus into a Discord-like four-column layout with a real AI provider management system, including API key validation, official logos, conditional member list rendering, and Discord-style colour palette.

**Architecture:** Add a new `providers` Zustand store (persisted to localStorage) alongside the existing `workspace` store. New layout components (IconRail, ChannelSidebar, MemberList) replace the old Sidebar and AIPanel. A Next.js API route handles server-side API key validation to avoid browser CORS and key exposure. The existing chat/simulation system is untouched.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, Zustand 5, shadcn/ui (base-ui), TypeScript 5, Jest + @testing-library/react

**Spec:** `docs/superpowers/specs/2026-05-23-ai-nexus-discord-redesign.md`

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Modify | `app/globals.css` | Discord deep-grey / warm off-white colour tokens |
| Modify | `types/index.ts` | Add `ConfiguredProvider` type |
| Create | `lib/providers/config.ts` | Built-in provider definitions (logo IDs, URLs, models, guides) |
| Create | `lib/store/providers.ts` | Zustand store — CRUD for configured providers, localStorage persistence |
| Create | `components/providers/ProviderLogo.tsx` | Inline SVG logos for each provider |
| Create | `lib/providers/validate.ts` | Pure validation logic (fetch + error mapping per provider) |
| Create | `app/api/validate-key/route.ts` | Next.js API route — server-side key validation |
| Create | `components/providers/EmptyMemberState.tsx` | Empty state UI when no AI configured |
| Create | `components/providers/APIKeyGuide.tsx` | Step-2 wizard: per-provider API key guide |
| Create | `components/providers/AddAIModal.tsx` | 3-step modal: choose → guide → input+validate |
| Create | `components/layout/IconRail.tsx` | 56 px left rail — logo, theme toggle, user avatar |
| Create | `components/layout/ChannelSidebar.tsx` | 240 px sidebar — conversations, AI list, workflows |
| Create | `components/layout/MemberList.tsx` | 240 px right panel — user + configured AIs |
| Modify | `app/workspace/page.tsx` | Wire four-column layout |
| Modify | `lib/ai-config.ts` | Remove `ONLINE_MEMBERS` fake data |
| Delete | `components/layout/Sidebar.tsx` | Replaced by ChannelSidebar |
| Delete | `components/layout/AIPanel.tsx` | Replaced by MemberList |
| Create | `__tests__/providers-store.test.ts` | Unit tests for providers store |
| Create | `__tests__/validate-key.test.ts` | Unit tests for validate-key route logic |
| Create | `__tests__/member-list.test.tsx` | Component tests for MemberList conditional rendering |

---

## Task 1: Colour System — `app/globals.css`

**Files:**
- Modify: `app/globals.css`

Replace the pure-black / pure-white tokens with Discord deep-grey (dark) and warm off-white (light).

- [ ] **Step 1: Replace colour tokens in globals.css**

Open `app/globals.css`. Replace the entire `:root` and `.dark` blocks (lines 51–118) with:

```css
:root {
  /* Warm off-white light mode */
  --background: oklch(0.972 0.006 75);        /* #f8f5f0 */
  --foreground: oklch(0.15 0 0);              /* #1a1a1a */
  --card: oklch(0.96 0.006 75);               /* #f2ede8 */
  --card-foreground: oklch(0.15 0 0);
  --popover: oklch(0.96 0.006 75);
  --popover-foreground: oklch(0.15 0 0);
  --primary: oklch(0.3 0 0);
  --primary-foreground: oklch(0.98 0 0);
  --secondary: oklch(0.92 0.007 75);          /* #e8e4de */
  --secondary-foreground: oklch(0.15 0 0);
  --muted: oklch(0.92 0.007 75);
  --muted-foreground: oklch(0.48 0 0);        /* #6b6b6b */
  --accent: oklch(0.9 0.007 75);              /* hover #e4e0d9 */
  --accent-foreground: oklch(0.15 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0 0 0 / 8%);
  --input: oklch(0.91 0.007 75);              /* #e8e4de */
  --ring: oklch(0.5 0 0);

  /* Layout-specific */
  --rail-bg: oklch(0.885 0.01 75);            /* #e3e0d8 */
  --sidebar-bg: oklch(0.93 0.008 75);         /* #ece9e3 */
  --chat-bg: oklch(0.972 0.006 75);           /* #f8f5f0 */
  --member-bg: oklch(0.93 0.008 75);          /* #ece9e3 */
  --input-bg: oklch(0.91 0.007 75);           /* #e8e4de */

  --radius: 0.5rem;

  /* Sidebar tokens (shadcn compat) */
  --sidebar: var(--sidebar-bg);
  --sidebar-foreground: var(--foreground);
  --sidebar-primary: var(--primary);
  --sidebar-primary-foreground: var(--primary-foreground);
  --sidebar-accent: var(--accent);
  --sidebar-accent-foreground: var(--accent-foreground);
  --sidebar-border: var(--border);
  --sidebar-ring: var(--ring);

  /* Charts */
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
}

.dark {
  /* Discord deep-grey dark mode */
  --background: oklch(0.238 0.004 264);       /* #313338 */
  --foreground: oklch(0.944 0.004 264);       /* #f2f3f5 */
  --card: oklch(0.212 0.004 264);             /* #2b2d31 */
  --card-foreground: oklch(0.944 0.004 264);
  --popover: oklch(0.212 0.004 264);
  --popover-foreground: oklch(0.944 0.004 264);
  --primary: oklch(0.85 0 0);
  --primary-foreground: oklch(0.2 0 0);
  --secondary: oklch(0.26 0.004 264);         /* #35373c */
  --secondary-foreground: oklch(0.944 0.004 264);
  --muted: oklch(0.26 0.004 264);
  --muted-foreground: oklch(0.62 0.007 264);  /* #949ba4 */
  --accent: oklch(0.26 0.004 264);            /* #35373c */
  --accent-foreground: oklch(0.944 0.004 264);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 8%);
  --input: oklch(0.262 0.006 264);            /* #383a40 */
  --ring: oklch(0.45 0 0);

  /* Layout-specific */
  --rail-bg: oklch(0.185 0.003 264);          /* #1e1f22 */
  --sidebar-bg: oklch(0.212 0.004 264);       /* #2b2d31 */
  --chat-bg: oklch(0.238 0.004 264);          /* #313338 */
  --member-bg: oklch(0.212 0.004 264);        /* #2b2d31 */
  --input-bg: oklch(0.262 0.006 264);         /* #383a40 */

  /* Sidebar tokens */
  --sidebar: var(--sidebar-bg);
  --sidebar-foreground: var(--foreground);
  --sidebar-primary: oklch(0.6 0.2 264);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: var(--accent);
  --sidebar-accent-foreground: var(--accent-foreground);
  --sidebar-border: var(--border);
  --sidebar-ring: var(--ring);

  /* Charts */
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
}
```

Also add to the `@theme inline` block at the top:

```css
  --color-rail-bg: var(--rail-bg);
  --color-sidebar-bg: var(--sidebar-bg);
  --color-chat-bg: var(--chat-bg);
  --color-member-bg: var(--member-bg);
  --color-input-bg: var(--input-bg);
```

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "style: Discord deep-grey dark / warm off-white light colour tokens"
```

---

## Task 2: Types — `types/index.ts`

**Files:**
- Modify: `types/index.ts`

- [ ] **Step 1: Add ConfiguredProvider type**

Add at the end of `types/index.ts`:

```typescript
export type ProviderStatus = 'online' | 'offline' | 'validating' | 'error'

export type BuiltinProviderId =
  | 'openai'
  | 'claude'
  | 'gemini'
  | 'grok'
  | 'mistral'
  | 'deepseek'
  | 'custom'

export interface ConfiguredProvider {
  id: string
  providerId: BuiltinProviderId
  displayName: string
  model: string
  apiKey: string
  apiBaseUrl?: string
  status: ProviderStatus
  errorMessage?: string
}
```

- [ ] **Step 2: Commit**

```bash
git add types/index.ts
git commit -m "types: add ConfiguredProvider, BuiltinProviderId, ProviderStatus"
```

---

## Task 3: Provider Config — `lib/providers/config.ts`

**Files:**
- Create: `lib/providers/config.ts`

This file holds static metadata for each built-in provider. No runtime logic.

- [ ] **Step 1: Create the file**

```typescript
// lib/providers/config.ts
import type { BuiltinProviderId } from '@/types'

export interface BuiltinProviderConfig {
  id: BuiltinProviderId
  displayName: string
  models: string[]
  defaultModel: string
  apiKeyUrl: string
  docsUrl: string
  apiBaseUrl: string
  validatePath: string  // path appended to apiBaseUrl to test the key
  guideSteps: string[]
}

export const BUILTIN_PROVIDERS: Record<Exclude<BuiltinProviderId, 'custom'>, BuiltinProviderConfig> = {
  openai: {
    id: 'openai',
    displayName: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    defaultModel: 'gpt-4o',
    apiKeyUrl: 'https://platform.openai.com/api-keys',
    docsUrl: 'https://platform.openai.com/docs',
    apiBaseUrl: 'https://api.openai.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 platform.openai.com 並登入',
      '點選左側選單「API Keys」',
      '點「Create new secret key」並命名',
      '複製金鑰（只顯示一次），貼回下方',
    ],
  },
  claude: {
    id: 'claude',
    displayName: 'Claude',
    models: ['claude-opus-4-7', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001'],
    defaultModel: 'claude-opus-4-7',
    apiKeyUrl: 'https://console.anthropic.com/settings/keys',
    docsUrl: 'https://docs.anthropic.com',
    apiBaseUrl: 'https://api.anthropic.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.anthropic.com 並登入',
      '點選「Settings」→「API Keys」',
      '點「Create Key」並命名',
      '複製金鑰，貼回下方',
    ],
  },
  gemini: {
    id: 'gemini',
    displayName: 'Gemini',
    models: ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-pro'],
    defaultModel: 'gemini-2.0-flash',
    apiKeyUrl: 'https://aistudio.google.com/apikey',
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
    apiBaseUrl: 'https://generativelanguage.googleapis.com',
    validatePath: '/v1beta/models',
    guideSteps: [
      '前往 aistudio.google.com 並以 Google 帳號登入',
      '點選左側「Get API Key」→「Create API Key」',
      '選擇專案（或建立新專案）',
      '複製金鑰，貼回下方',
    ],
  },
  grok: {
    id: 'grok',
    displayName: 'Grok',
    models: ['grok-3', 'grok-3-mini', 'grok-2-1212'],
    defaultModel: 'grok-3',
    apiKeyUrl: 'https://console.x.ai',
    docsUrl: 'https://docs.x.ai',
    apiBaseUrl: 'https://api.x.ai',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.x.ai 並登入（需 X 帳號）',
      '點選「API Keys」→「Create API Key」',
      '複製金鑰，貼回下方',
    ],
  },
  mistral: {
    id: 'mistral',
    displayName: 'Mistral',
    models: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest'],
    defaultModel: 'mistral-large-latest',
    apiKeyUrl: 'https://console.mistral.ai/api-keys',
    docsUrl: 'https://docs.mistral.ai',
    apiBaseUrl: 'https://api.mistral.ai',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 console.mistral.ai 並登入',
      '點選「API Keys」→「Create new key」',
      '複製金鑰，貼回下方',
    ],
  },
  deepseek: {
    id: 'deepseek',
    displayName: 'DeepSeek',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
    apiKeyUrl: 'https://platform.deepseek.com/api_keys',
    docsUrl: 'https://platform.deepseek.com/docs',
    apiBaseUrl: 'https://api.deepseek.com',
    validatePath: '/v1/models',
    guideSteps: [
      '前往 platform.deepseek.com 並登入',
      '點選「API Keys」→「Create API Key」',
      '複製金鑰，貼回下方',
    ],
  },
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/providers/config.ts
git commit -m "feat: add built-in provider config metadata"
```

---

## Task 4: Provider Store — `lib/store/providers.ts`

**Files:**
- Create: `lib/store/providers.ts`
- Create: `__tests__/providers-store.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
// __tests__/providers-store.test.ts
import { act } from '@testing-library/react'
import { useProvidersStore } from '@/lib/store/providers'

const MOCK_PROVIDER = {
  id: 'test-id',
  providerId: 'openai' as const,
  displayName: 'OpenAI',
  model: 'gpt-4o',
  apiKey: 'sk-test',
  status: 'offline' as const,
}

beforeEach(() => {
  useProvidersStore.setState({ providers: [] })
})

describe('addProvider', () => {
  it('adds a provider to the list', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    expect(useProvidersStore.getState().providers).toHaveLength(1)
    expect(useProvidersStore.getState().providers[0].id).toBe('test-id')
  })
})

describe('removeProvider', () => {
  it('removes a provider by id', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().removeProvider('test-id'))
    expect(useProvidersStore.getState().providers).toHaveLength(0)
  })
})

describe('updateProviderStatus', () => {
  it('sets status and clears errorMessage on online', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().updateProviderStatus('test-id', 'online'))
    const p = useProvidersStore.getState().providers[0]
    expect(p.status).toBe('online')
    expect(p.errorMessage).toBeUndefined()
  })

  it('sets status and errorMessage on error', () => {
    act(() => useProvidersStore.getState().addProvider(MOCK_PROVIDER))
    act(() => useProvidersStore.getState().updateProviderStatus('test-id', 'error', 'Invalid key'))
    const p = useProvidersStore.getState().providers[0]
    expect(p.status).toBe('error')
    expect(p.errorMessage).toBe('Invalid key')
  })
})

describe('getOnlineProviders', () => {
  it('returns only online providers', () => {
    act(() => {
      useProvidersStore.getState().addProvider({ ...MOCK_PROVIDER, id: 'a', status: 'online' })
      useProvidersStore.getState().addProvider({ ...MOCK_PROVIDER, id: 'b', status: 'offline' })
    })
    expect(useProvidersStore.getState().getOnlineProviders()).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npx jest __tests__/providers-store.test.ts --no-coverage
```

Expected: `Cannot find module '@/lib/store/providers'`

- [ ] **Step 3: Create the store**

```typescript
// lib/store/providers.ts
import { create } from 'zustand'
import type { ConfiguredProvider, ProviderStatus } from '@/types'

const STORAGE_KEY = 'ai_nexus_providers'

function loadFromStorage(): ConfiguredProvider[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ConfiguredProvider[]) : []
  } catch {
    return []
  }
}

function saveToStorage(providers: ConfiguredProvider[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(providers))
}

interface ProvidersStore {
  providers: ConfiguredProvider[]
  addProvider: (provider: ConfiguredProvider) => void
  removeProvider: (id: string) => void
  updateProviderStatus: (id: string, status: ProviderStatus, errorMessage?: string) => void
  getOnlineProviders: () => ConfiguredProvider[]
  hydrate: () => void
}

export const useProvidersStore = create<ProvidersStore>((set, get) => ({
  providers: [],

  addProvider: (provider) => {
    set((state) => {
      const next = [...state.providers, provider]
      saveToStorage(next)
      return { providers: next }
    })
  },

  removeProvider: (id) => {
    set((state) => {
      const next = state.providers.filter((p) => p.id !== id)
      saveToStorage(next)
      return { providers: next }
    })
  },

  updateProviderStatus: (id, status, errorMessage?) => {
    set((state) => {
      const next = state.providers.map((p) =>
        p.id === id
          ? { ...p, status, errorMessage: status === 'error' ? errorMessage : undefined }
          : p
      )
      saveToStorage(next)
      return { providers: next }
    })
  },

  getOnlineProviders: () => get().providers.filter((p) => p.status === 'online'),

  hydrate: () => {
    const loaded = loadFromStorage()
    if (loaded.length > 0) {
      set({ providers: loaded.map((p) => ({ ...p, status: 'offline' })) })
    }
  },
}))
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx jest __tests__/providers-store.test.ts --no-coverage
```

Expected: 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add lib/store/providers.ts __tests__/providers-store.test.ts
git commit -m "feat: add providers Zustand store with localStorage persistence"
```

---

## Task 5: Provider Logo Component — `components/providers/ProviderLogo.tsx`

**Files:**
- Create: `components/providers/ProviderLogo.tsx`

Inline SVG logos. No external image dependencies.

- [ ] **Step 1: Create the component**

```tsx
// components/providers/ProviderLogo.tsx
import { cn } from '@/lib/utils'
import type { BuiltinProviderId } from '@/types'

interface ProviderLogoProps {
  providerId: BuiltinProviderId
  size?: number
  className?: string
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

export function ProviderLogo({ providerId, size = 24, className, name }: ProviderLogoProps & { name?: string }) {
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
      default:
        return <CustomLogo size={size} name={name} />
    }
  })()

  return <span className={wrapperClass}>{logo}</span>
}
```

- [ ] **Step 2: Commit**

```bash
git add components/providers/ProviderLogo.tsx
git commit -m "feat: add ProviderLogo component with inline SVG logos"
```

---

## Task 6: Validate-Key API Route — `app/api/validate-key/route.ts`

**Files:**
- Create: `app/api/validate-key/route.ts`
- Create: `__tests__/validate-key.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// __tests__/validate-key.test.ts
// Tests the pure validation logic, not the Next.js route handler
import { validateKey } from '@/lib/providers/validate'

global.fetch = jest.fn()

const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>

beforeEach(() => {
  mockFetch.mockReset()
})

describe('validateKey', () => {
  it('returns valid:true for 200 response', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(true)
  })

  it('returns valid:false with error for 401', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{"error":"invalid"}', { status: 401 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-bad', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/金鑰無效/)
  })

  it('returns valid:false with error for 429', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 429 }))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/額度/)
  })

  it('returns valid:false on network error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network failure'))
    const result = await validateKey({ providerId: 'openai', apiKey: 'sk-test', model: 'gpt-4o' })
    expect(result.valid).toBe(false)
    expect(result.error).toMatch(/無法連線/)
  })

  it('handles gemini key-in-query-param style', async () => {
    mockFetch.mockResolvedValueOnce(new Response('{}', { status: 200 }))
    const result = await validateKey({ providerId: 'gemini', apiKey: 'AIza-test', model: 'gemini-2.0-flash' })
    expect(result.valid).toBe(true)
    const call = mockFetch.mock.calls[0]
    expect(call[0].toString()).toContain('key=AIza-test')
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npx jest __tests__/validate-key.test.ts --no-coverage
```

Expected: `Cannot find module '@/lib/providers/validate'`

- [ ] **Step 3: Create the validation logic**

```typescript
// lib/providers/validate.ts
import { BUILTIN_PROVIDERS } from '@/lib/providers/config'
import type { BuiltinProviderId } from '@/types'

interface ValidateInput {
  providerId: BuiltinProviderId
  apiKey: string
  model: string
  apiBaseUrl?: string
}

interface ValidateResult {
  valid: boolean
  error?: string
}

export async function validateKey(input: ValidateInput): Promise<ValidateResult> {
  const { providerId, apiKey, apiBaseUrl } = input

  const config = providerId !== 'custom' ? BUILTIN_PROVIDERS[providerId] : null
  const baseUrl = apiBaseUrl ?? config?.apiBaseUrl ?? ''
  const validatePath = config?.validatePath ?? '/v1/models'
  const url = `${baseUrl}${validatePath}`

  try {
    let response: Response

    if (providerId === 'gemini') {
      response = await fetch(`${url}?key=${encodeURIComponent(apiKey)}`)
    } else {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (providerId === 'claude') {
        headers['x-api-key'] = apiKey
        headers['anthropic-version'] = '2023-06-01'
      } else {
        headers['Authorization'] = `Bearer ${apiKey}`
      }
      response = await fetch(url, { headers })
    }

    if (response.ok) return { valid: true }

    if (response.status === 401 || response.status === 403) {
      return { valid: false, error: '金鑰無效或已撤銷，請確認後重試' }
    }
    if (response.status === 429) {
      return { valid: false, error: '額度不足或請求過於頻繁' }
    }
    return { valid: false, error: `驗證失敗（HTTP ${response.status}）` }
  } catch {
    return { valid: false, error: '無法連線到 API，請確認網路或 Base URL' }
  }
}
```

- [ ] **Step 4: Create the API route**

```typescript
// app/api/validate-key/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { validateKey } from '@/lib/providers/validate'
import type { BuiltinProviderId } from '@/types'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)

  if (!body?.providerId || !body?.apiKey) {
    return NextResponse.json({ valid: false, error: '缺少必要欄位' }, { status: 400 })
  }

  const result = await validateKey({
    providerId: body.providerId as BuiltinProviderId,
    apiKey: body.apiKey as string,
    model: body.model ?? '',
    apiBaseUrl: body.apiBaseUrl,
  })

  return NextResponse.json(result)
}
```

- [ ] **Step 5: Run tests — expect PASS**

```bash
npx jest __tests__/validate-key.test.ts --no-coverage
```

Expected: 5 tests pass.

- [ ] **Step 6: Commit**

```bash
git add lib/providers/validate.ts app/api/validate-key/route.ts __tests__/validate-key.test.ts
git commit -m "feat: add server-side API key validation route and logic"
```

---

## Task 7: Empty Member State — `components/providers/EmptyMemberState.tsx`

**Files:**
- Create: `components/providers/EmptyMemberState.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/providers/EmptyMemberState.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add components/providers/EmptyMemberState.tsx
git commit -m "feat: add EmptyMemberState component"
```

---

## Task 8: API Key Guide — `components/providers/APIKeyGuide.tsx`

**Files:**
- Create: `components/providers/APIKeyGuide.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/providers/APIKeyGuide.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add components/providers/APIKeyGuide.tsx
git commit -m "feat: add APIKeyGuide step-by-step component"
```

---

## Task 9: Add AI Modal — `components/providers/AddAIModal.tsx`

**Files:**
- Create: `components/providers/AddAIModal.tsx`

Three-step wizard: choose provider → guide → input & validate.

- [ ] **Step 1: Create the component**

```tsx
// components/providers/AddAIModal.tsx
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
                  className="mt-1 h-8 text-sm bg-input-bg"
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
                  className="h-8 text-sm pr-8 bg-input-bg"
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
                  className="mt-1 w-full h-8 text-sm px-2 rounded-md border bg-input-bg text-foreground"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  {builtinConfig.models.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              ) : (
                <Input
                  className="mt-1 h-8 text-sm bg-input-bg"
                  placeholder="模型名稱"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">顯示名稱（選填）</label>
              <Input
                className="mt-1 h-8 text-sm bg-input-bg"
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
```

- [ ] **Step 2: Commit**

```bash
git add components/providers/AddAIModal.tsx
git commit -m "feat: add 3-step AddAIModal wizard with validation"
```

---

## Task 10: Icon Rail — `components/layout/IconRail.tsx`

**Files:**
- Create: `components/layout/IconRail.tsx`

56 px far-left rail: logo, theme toggle, user avatar.

- [ ] **Step 1: Create the component**

```tsx
// components/layout/IconRail.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/IconRail.tsx
git commit -m "feat: add IconRail component"
```

---

## Task 11: Channel Sidebar — `components/layout/ChannelSidebar.tsx`

**Files:**
- Create: `components/layout/ChannelSidebar.tsx`

Replaces Sidebar.tsx. Shows conversations + configured AI list (clickable) + workflows.

- [ ] **Step 1: Create the component**

```tsx
// components/layout/ChannelSidebar.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { AIName } from '@/types'
import { useWorkspaceStore } from '@/lib/store/workspace'
import { useAuthStore } from '@/lib/store/auth'
import { useProvidersStore } from '@/lib/store/providers'
import { useTranslation } from '@/lib/i18n'
import { conversations as convApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Plus, MessageSquare, GitBranch, Settings, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { ProviderLogo } from '@/components/providers/ProviderLogo'
import { AddAIModal } from '@/components/providers/AddAIModal'

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="px-3 pt-4 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function ChannelSidebar() {
  const { conversations, activeConversationId, setActiveConversation, addBackendConversation, loadBackendConversations } =
    useWorkspaceStore()
  const { isLoggedIn } = useAuthStore()
  const { providers } = useProvidersStore()
  const { t } = useTranslation()
  const router = useRouter()
  const [showAddAI, setShowAddAI] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) return
    convApi.list().then((convs) => {
      if (convs.length > 0) {
        loadBackendConversations(
          convs.map((c) => ({
            id: c.id,
            title: c.title,
            mode: c.mode,
            messages: c.messages.map((m) => ({
              id: m.id,
              type: m.type as 'user' | 'ai',
              aiName: m.ai_name as AIName | undefined,
              aiRole: m.ai_role,
              content: m.content,
              timestamp: m.timestamp,
              isStreaming: false,
            })),
          }))
        )
      }
    }).catch(console.error)
  }, [isLoggedIn, loadBackendConversations])

  const handleNewChat = async () => {
    if (isLoggedIn) {
      try {
        const conv = await convApi.create('New Conversation', 'code_debug')
        addBackendConversation(conv.id, conv.title, conv.mode)
      } catch {
        addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
      }
    } else {
      addBackendConversation(`local-${Date.now()}`, t('chat.newChat'), 'code_debug')
    }
  }

  return (
    <>
      <aside className="flex flex-col w-60 flex-shrink-0 bg-[var(--sidebar-bg)] border-r border-border">
        <div className="p-3 flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2 h-8 bg-transparent border-border"
            onClick={handleNewChat}
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="text-sm">{t('sidebar.newChat')}</span>
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <SectionHeader label={t('sidebar.conversations')} />
          <nav className="space-y-0.5 px-2">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setActiveConversation(conv.id)}
                className={cn(
                  'w-full flex flex-col items-start rounded-md px-2 py-2 text-left transition-colors hover:bg-accent',
                  activeConversationId === conv.id && 'bg-accent'
                )}
              >
                <div className="flex items-center gap-2 w-full">
                  <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
                  <span className="text-sm font-medium truncate">{conv.title}</span>
                </div>
                <span className="text-xs text-muted-foreground truncate pl-5 w-full">
                  {conv.preview}
                </span>
              </button>
            ))}
          </nav>

          <Separator className="my-2 bg-border" />

          <div className="flex items-center justify-between px-3 pt-4 pb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              AI 成員
            </span>
            <button
              onClick={() => setShowAddAI(true)}
              className="text-muted-foreground hover:text-foreground text-xs"
              title="新增 AI"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-0.5 px-2">
            {providers.length === 0 ? (
              <button
                onClick={() => setShowAddAI(true)}
                className="w-full flex items-center gap-2 rounded-md px-2 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                新增第一個 AI
              </button>
            ) : (
              providers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent transition-colors cursor-pointer"
                >
                  <ProviderLogo providerId={p.providerId} size={18} />
                  <span className="text-sm flex-1 truncate">{p.displayName}</span>
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full flex-shrink-0',
                      p.status === 'online' && 'bg-emerald-500',
                      p.status === 'validating' && 'bg-amber-500 animate-pulse',
                      (p.status === 'offline' || p.status === 'error') && 'bg-muted-foreground/40'
                    )}
                  />
                </div>
              ))
            )}
          </div>

          <Separator className="my-2 bg-border" />

          <SectionHeader label={t('sidebar.workflows')} />
          <div className="space-y-0.5 px-2">
            {[t('sidebar.workflows.pythonDebug'), t('sidebar.workflows.reportGen')].map((name) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent cursor-pointer transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
                <span className="text-sm flex-1 truncate">{name}</span>
                <ChevronRight className="w-3 h-3 text-muted-foreground" />
              </div>
            ))}
          </div>

          <div className="h-4" />
        </ScrollArea>

        <div className="p-3 border-t border-border flex-shrink-0">
          <button
            type="button"
            onClick={() => router.push('/settings')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>{t('sidebar.settings')}</span>
          </button>
        </div>
      </aside>

      {showAddAI && <AddAIModal onClose={() => setShowAddAI(false)} />}
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/ChannelSidebar.tsx
git commit -m "feat: add ChannelSidebar replacing Sidebar with provider list + AddAI"
```

---

## Task 12: Member List — `components/layout/MemberList.tsx`

**Files:**
- Create: `components/layout/MemberList.tsx`
- Create: `__tests__/member-list.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
// __tests__/member-list.test.tsx
import { render, screen } from '@testing-library/react'
import { MemberList } from '@/components/layout/MemberList'
import { useProvidersStore } from '@/lib/store/providers'

jest.mock('@/lib/store/providers')
jest.mock('@/components/providers/AddAIModal', () => ({
  AddAIModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="add-ai-modal">
      <button onClick={onClose}>Close</button>
    </div>
  ),
}))

const mockUseProvidersStore = useProvidersStore as jest.MockedFunction<typeof useProvidersStore>

describe('MemberList', () => {
  it('shows empty state when no providers configured', () => {
    mockUseProvidersStore.mockReturnValue({ providers: [] } as any)
    render(<MemberList />)
    expect(screen.getByText('尚未新增任何 AI')).toBeInTheDocument()
    expect(screen.queryByText('AI 成員')).not.toBeInTheDocument()
  })

  it('shows AI members section when providers exist', () => {
    mockUseProvidersStore.mockReturnValue({
      providers: [{
        id: '1',
        providerId: 'openai',
        displayName: 'OpenAI',
        model: 'gpt-4o',
        apiKey: 'sk-test',
        status: 'online',
      }],
    } as any)
    render(<MemberList />)
    expect(screen.getByText('OpenAI')).toBeInTheDocument()
    expect(screen.getByText('AI 成員')).toBeInTheDocument()
  })

  it('always shows the user section', () => {
    mockUseProvidersStore.mockReturnValue({ providers: [] } as any)
    render(<MemberList />)
    expect(screen.getByText('成員')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npx jest __tests__/member-list.test.tsx --no-coverage
```

Expected: `Cannot find module '@/components/layout/MemberList'`

- [ ] **Step 3: Create the component**

```tsx
// components/layout/MemberList.tsx
'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useProvidersStore } from '@/lib/store/providers'
import { ProviderLogo } from '@/components/providers/ProviderLogo'
import { EmptyMemberState } from '@/components/providers/EmptyMemberState'
import { AddAIModal } from '@/components/providers/AddAIModal'
import { Separator } from '@/components/ui/separator'

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="px-4 pt-4 pb-1">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function MemberList() {
  const { providers } = useProvidersStore()
  const [showAddAI, setShowAddAI] = useState(false)

  return (
    <>
      <aside className="flex flex-col w-60 flex-shrink-0 bg-[var(--member-bg)] border-l border-border overflow-y-auto">
        <SectionLabel label="成員" />
        {/* Current user */}
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
            <div className="relative flex-shrink-0">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
                我
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-[var(--member-bg)]" />
            </div>
            <span className="text-sm font-medium">你</span>
          </div>
        </div>

        <Separator className="bg-border" />

        {providers.length === 0 ? (
          <EmptyMemberState onAddAI={() => setShowAddAI(true)} />
        ) : (
          <>
            <SectionLabel label="AI 成員" />
            <div className="px-3 space-y-0.5 pb-2">
              {providers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-accent transition-colors"
                >
                  <div className="relative flex-shrink-0">
                    <ProviderLogo providerId={p.providerId} size={24} />
                    <span
                      className={cn(
                        'absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-1 ring-[var(--member-bg)]',
                        p.status === 'online' && 'bg-emerald-500',
                        p.status === 'validating' && 'bg-amber-500',
                        (p.status === 'offline' || p.status === 'error') && 'bg-muted-foreground/40'
                      )}
                    />
                    {p.status === 'validating' && (
                      <Loader2 className="absolute -bottom-1 -right-1 w-3 h-3 text-amber-500 animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.displayName}</p>
                    <p className={cn(
                      'text-[10px] truncate',
                      p.status === 'online' && 'text-emerald-500',
                      p.status === 'validating' && 'text-amber-500',
                      p.status === 'error' && 'text-destructive',
                      p.status === 'offline' && 'text-muted-foreground'
                    )}>
                      {p.status === 'online' && '在線'}
                      {p.status === 'offline' && '離線'}
                      {p.status === 'validating' && '驗證中…'}
                      {p.status === 'error' && (p.errorMessage ?? '連線錯誤')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-3 pb-3">
              <button
                onClick={() => setShowAddAI(true)}
                className="w-full text-xs text-muted-foreground hover:text-foreground text-left px-2 py-1.5 rounded-md hover:bg-accent transition-colors"
              >
                + 新增 AI
              </button>
            </div>
          </>
        )}
      </aside>

      {showAddAI && <AddAIModal onClose={() => setShowAddAI(false)} />}
    </>
  )
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx jest __tests__/member-list.test.tsx --no-coverage
```

Expected: 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add components/layout/MemberList.tsx __tests__/member-list.test.tsx
git commit -m "feat: add MemberList with conditional AI rendering and empty state"
```

---

## Task 13: Workspace Page & Provider Hydration — `app/workspace/page.tsx`

**Files:**
- Modify: `app/workspace/page.tsx`

Wire up four-column layout and provider store hydration.

- [ ] **Step 1: Update workspace page**

Replace the entire contents of `app/workspace/page.tsx`:

```tsx
// app/workspace/page.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add app/workspace/page.tsx
git commit -m "feat: wire four-column Discord layout in workspace page"
```

---

## Task 14: Cleanup — Remove Deprecated Files & Fake Data

**Files:**
- Delete: `components/layout/Sidebar.tsx`
- Delete: `components/layout/AIPanel.tsx`
- Modify: `lib/ai-config.ts`

- [ ] **Step 1: Delete deprecated layout components**

```bash
rm components/layout/Sidebar.tsx
rm components/layout/AIPanel.tsx
```

- [ ] **Step 2: Remove ONLINE_MEMBERS from ai-config.ts**

Open `lib/ai-config.ts`. Remove the `ONLINE_MEMBERS` export (lines 49–53):

```typescript
// DELETE these lines from lib/ai-config.ts:
export const ONLINE_MEMBERS = [
  { id: '1', name: 'Alex Chen', initials: 'AC' },
  { id: '2', name: 'Maria Torres', initials: 'MT' },
  { id: '3', name: 'Sam Park', initials: 'SP' },
]
```

- [ ] **Step 3: Run all tests to verify nothing broke**

```bash
npx jest --no-coverage
```

Expected: all tests pass (providers-store, validate-key, member-list, engine, store).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove deprecated Sidebar, AIPanel and fake ONLINE_MEMBERS"
```

---

## Task 15: Smoke Test — Dev Server

**Files:** none (manual verification)

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Verify in browser at http://localhost:3000/workspace**

Check:
- [ ] Four columns visible: icon rail (56 px) | sidebar | chat | member list
- [ ] Dark mode = Discord deep grey (#313338); light mode = warm off-white (#f8f5f0)
- [ ] Member list shows only the user, empty-state prompt "尚未新增任何 AI"
- [ ] Clicking "+ 新增 AI" opens the 3-step modal
- [ ] Step 1 shows 7 provider cards with logos
- [ ] Step 2 shows per-provider guide + official link button
- [ ] Step 3 shows API key input + model selector + validate button
- [ ] After adding a provider, it appears in both sidebar AI list and member list
- [ ] Theme toggle in icon rail switches between dark/light correctly

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: verify Discord UI redesign smoke test complete"
```
