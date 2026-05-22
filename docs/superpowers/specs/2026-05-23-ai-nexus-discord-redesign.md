# AI Nexus — Discord-like UI 改版設計規格書

**日期：** 2026-05-23  
**範圍：** 前端 UI 完整重構，不動後端  
**方案：** 方案 A — 完整 Discord 風格重建

---

## 1. 目標

將現有 AI Nexus 三欄布局（Sidebar + ChatArea + AIPanel）改版為 Discord 風格四欄布局，並加入真實的 AI provider 管理系統，包含 API key 輸入、驗證、在線狀態顯示、官方 logo 頭像，以及當無 AI 時的空狀態引導流程。

---

## 2. 整體布局

```
┌──────┬──────────────────┬──────────────────────────┬──────────────────┐
│ Rail │ Channel Sidebar  │       Chat Area           │   Member List    │
│ 56px │     240px        │         flex              │     240px        │
└──────┴──────────────────┴──────────────────────────┴──────────────────┘
```

- **Icon Rail**（56px）：App logo、workspace 切換圖示、主題切換、使用者頭像
- **Channel Sidebar**（240px）：對話列表、已新增 AI 清單（可點擊切換對話對象）、Workflow 區、設定入口
- **Chat Area**（flex）：訊息歷史、訊息輸入框，不動
- **Member List**（240px）：使用者 + 已驗證 AI，條件渲染

---

## 3. 色彩系統

### 深色模式（Discord 風格深灰）

| 區域 | CSS 變數 | 色值 |
|---|---|---|
| Icon Rail | `--rail-bg` | `#1e1f22` |
| Channel Sidebar | `--sidebar-bg` | `#2b2d31` |
| Chat 主區域 | `--chat-bg` | `#313338` |
| Member List | `--member-bg` | `#2b2d31` |
| Input 框背景 | `--input-bg` | `#383a40` |
| 主要文字 | `--foreground` | `#f2f3f5` |
| 次要文字 | `--muted-foreground` | `#949ba4` |
| Hover | `--accent` | `#35373c` |
| 邊框 | `--border` | `rgba(255,255,255,0.08)` |

### 淺色模式（奶白色）

| 區域 | CSS 變數 | 色值 |
|---|---|---|
| Icon Rail | `--rail-bg` | `#e3e0d8` |
| Channel Sidebar | `--sidebar-bg` | `#ece9e3` |
| Chat 主區域 | `--chat-bg` | `#f8f5f0` |
| Member List | `--member-bg` | `#ece9e3` |
| Input 框背景 | `--input-bg` | `#e8e4de` |
| 主要文字 | `--foreground` | `#1a1a1a` |
| 次要文字 | `--muted-foreground` | `#6b6b6b` |
| Hover | `--accent` | `#e4e0d9` |
| 邊框 | `--border` | `rgba(0,0,0,0.08)` |

---

## 4. Provider 系統

### 資料結構

```typescript
interface ConfiguredProvider {
  id: string              // uuid
  providerId: string      // 'openai' | 'claude' | 'gemini' | 'grok' | 'mistral' | 'deepseek' | 'custom'
  displayName: string     // 預設用官方名，可自訂
  model: string           // e.g. 'gpt-4o'
  apiKey: string          // 存 localStorage
  apiBaseUrl?: string     // 僅自訂 provider 需要
  status: 'online' | 'offline' | 'validating' | 'error'
  errorMessage?: string
}
```

### 六個內建 Provider

| ID | 顯示名稱 | 官方 API Key 頁面 | 預設 Model |
|---|---|---|---|
| `openai` | OpenAI | platform.openai.com/api-keys | gpt-4o |
| `claude` | Claude | console.anthropic.com | claude-opus-4-7 |
| `gemini` | Gemini | aistudio.google.com/apikey | gemini-2.0-flash |
| `grok` | Grok | console.x.ai | grok-3 |
| `mistral` | Mistral | console.mistral.ai/api-keys | mistral-large-latest |
| `deepseek` | DeepSeek | platform.deepseek.com/api_keys | deepseek-chat |

自訂 provider 需填：名稱、API Base URL、Model Name、API Key。

### API Key 驗證

前端 → `POST /api/validate-key` → Next.js server-side 對各 provider 發測試請求  
→ 回傳 `{ valid: true }` 或 `{ valid: false, error: string }`  
→ Zustand 更新 `status`

各 provider 驗證端點：
- OpenAI：`GET /v1/models`（header: `Authorization: Bearer {key}`）
- Claude：`GET /v1/models`（header: `x-api-key: {key}`）
- Gemini：`GET /v1beta/models`（query: `?key={key}`）
- Grok：`GET /v1/models`（header: `Authorization: Bearer {key}`）
- Mistral：`GET /v1/models`（header: `Authorization: Bearer {key}`）
- DeepSeek：`GET /v1/models`（header: `Authorization: Bearer {key}`）
- Custom：`GET {apiBaseUrl}/models` 或簡單 ping

---

## 5. Member List 邏輯

```
若 configuredProviders.length === 0：
  只顯示使用者本人
  空狀態 UI：「尚未新增任何 AI」+ 「新增第一個 AI」按鈕

若 configuredProviders.length > 0：
  — 使用者 —
  ● 目前使用者（綠點）

  — AI 成員 —
  ● online AI（綠點）
  ○ offline / error AI（灰點）
  ⟳ validating AI（旋轉動畫）

  底部：「+ 新增 AI」按鈕
```

未被新增的 provider 完全不出現。

---

## 6. 新增 AI Wizard（三步驟 Modal）

### Step 1 — 選擇 Provider

6 個內建 provider 的 logo grid + 「+ 自訂 AI」選項。

### Step 2 — API Key 教學

每個 provider 有各自的教學步驟文字 + 「開啟官方網站 ↗」按鈕。可點「我已有 API Key」跳過直接到 Step 3。

### Step 3 — 輸入 & 驗證

- API Key 輸入框（可顯示/隱藏）
- Model 下拉選單（內建 provider 有預設清單；自訂 provider 手動輸入）
- 顯示名稱（選填）
- 自訂 provider 額外需要：API Base URL
- 「驗證並新增」按鈕 → 顯示 validating 狀態 → 成功或失敗訊息

---

## 7. AI 頭像（ProviderLogo）

| Provider | Logo 處理 |
|---|---|
| OpenAI | SVG 黑色 logo，dark mode 反白 |
| Claude | Anthropic 橘色漸層 logo |
| Gemini | Google 彩色 Gemini 星形 logo |
| Grok | xAI 白色 X logo；light mode 加深色底圓 |
| Mistral | 橘紅色船帆 logo |
| DeepSeek | 藍色 DeepSeek logo |
| Custom | emoji 或首字母圓形頭像 |

`ProviderLogo` component 接受 `providerId`、`size`、`className` props。

---

## 8. 元件結構

### 新增檔案

```
lib/providers/config.ts
lib/store/providers.ts
components/layout/IconRail.tsx
components/layout/ChannelSidebar.tsx
components/layout/MemberList.tsx
components/providers/AddAIModal.tsx
components/providers/ProviderLogo.tsx
components/providers/APIKeyGuide.tsx
components/providers/EmptyMemberState.tsx
app/api/validate-key/route.ts
```

### 修改現有檔案

```
app/globals.css              ← Discord 色彩系統
app/workspace/page.tsx       ← 四欄布局 + IconRail
lib/ai-config.ts             ← 移除假 ONLINE_MEMBERS
types/index.ts               ← 加入 ConfiguredProvider 型別
```

### 刪除檔案（使用者確認）

```
components/layout/Sidebar.tsx   → 由 ChannelSidebar 取代
components/layout/AIPanel.tsx   → 由 MemberList 取代
```

### 不動的檔案

```
components/chat/ChatArea.tsx
components/chat/InputBar.tsx
components/chat/MessageBubble.tsx
lib/store/workspace.ts
lib/simulation/
lib/api.ts
backend/
```

---

## 9. 不在本次範圍內

- 後端 API key 加密儲存
- 多人群組即時同步
- AI Workflow 執行邏輯
- Claude Code 整合
- Prompt Marketplace
