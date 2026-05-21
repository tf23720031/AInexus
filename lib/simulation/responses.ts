import type { AIResponse, Conversation, ConversationMode } from '@/types'
import type { Language } from '@/lib/i18n'

const RESPONSES_ZH: Record<ConversationMode, AIResponse[]> = {
  code_debug: [
    {
      aiName: 'ChatGPT',
      role: '初步分析',
      content:
        '我已分析了這個追蹤記錄，找到了根本原因。問題出在 `process_data()` 函數中——你在原地修改列表的同時進行迭代，導致某些項目被跳過。for 迴圈保留了對原始列表的引用，因此在迭代過程中刪除元素會導致索引偏移。建議使用列表推導式來構建新的過濾列表，而不是直接修改原始資料結構，這樣既能解決問題，也更符合 Python 的慣用寫法。',
    },
    {
      aiName: 'Claude',
      role: '程式重構',
      content:
        'ChatGPT 的診斷正確。重構後的解決方案：`processed = [transform(item) for item in data if is_valid(item)]`。列表推導式完全消除了就地修改的問題，也更符合 Python 慣用寫法。我還注意到原始程式碼中 `transform()` 被呼叫了兩次——一次在條件判斷，一次在主體——使處理時間加倍。推導式對每個有效項目只呼叫一次，既正確又高效，完全解決這個效能問題。',
    },
    {
      aiName: 'Gemini',
      role: '邊界案例審查',
      content:
        '補充邊界情況：如果 `data` 包含 `None` 值，`transform()` 會拋出 TypeError。請加入保護條件：`[transform(item) for item in data if item is not None and is_valid(item)]`。此外，如果資料集很大，生成器表達式比完整列表使用的記憶體少得多。對於超大型資料集，可考慮使用 `itertools.islice` 進行分塊處理，使記憶體用量保持穩定，不受輸入規模影響。',
    },
    {
      aiName: 'DeepSeek',
      role: '邏輯驗證',
      content:
        '邏輯已驗證。列表推導式的時間複雜度為 O(n)，空間複雜度為 O(n)——對於此轉換操作是最佳方案。若 `is_valid()` 涉及昂貴的 I/O 或重複計算，使用 `functools.lru_cache` 快取結果會有顯著幫助。測試覆蓋率應包括：空列表、全 None 輸入、全無效項目，以及混合有效/無效資料這四個案例，涵蓋修正函數的完整決策樹。',
    },
    {
      aiName: 'System',
      role: '最終答案',
      content:
        '四位審閱者達成共識。修復方案：帶有 None 保護條件的列表推導式。Claude Code 正在將修補程式套用至 `src/data_processor.py`。DeepSeek 指定的所有測試案例已加入測試套件，確保修復方案的完整性。',
    },
  ],
  report: [
    {
      aiName: 'ChatGPT',
      role: '初稿撰寫',
      content:
        '第四季財務業績報告草稿結構：執行摘要以年增 23% 的營收增長作為核心指標。各節內容包括：營收分析（按產品線和地區細分）、成本結構回顧（人員增長與效率比）、Q4 里程碑（產品發布和重要合作夥伴關係），以及 2025 年展望，提供三種情景——保守 15%、基準 25% 和樂觀 35% 的增長預測，供董事會參考決策。',
    },
    {
      aiName: 'Claude',
      role: '文案優化',
      content:
        '架構紮實。改進執行摘要的清晰度：以具體的營收里程碑數字開篇，接著說明策略意義，最後呈現支撐數據。全文去除被動語態——使用「營收增長」而非「錄得營收增長」。修訂展望部分，將基準情景作為主要預測，上行和下行情景改為附注而非並列選項。提供明確的建議視角，讓決策者可以更快做出判斷，減少認知負擔。',
    },
    {
      aiName: 'Gemini',
      role: '市場背景補充',
      content:
        '強化敘述的市場背景：Q4 行業基準數據顯示該行業平均營收增長 14%。公司 23% 的成績比市場平均高出 64%——這是強而有力的競爭定位聲明。最接近的競爭對手分別報告了 18%、12% 和 9%。建議在「營收分析」和「成本結構」之間加入「市場定位」段落，結合競爭格局來詮釋業績表現，讓數據更具說服力。',
    },
    {
      aiName: 'DeepSeek',
      role: '結構審查',
      content:
        '報告結構審查完畢。發現一個缺口：成本結構部分缺乏單位經濟指標——獲客成本或毛利率百分比可為敘述提供具體的數字錨點。沒有這些數據，讀者無法獨立評估增長是否盈利。建議加入兩個最大客戶群體的 CAC 和 LTV 數據，可從財務團隊的 Q4 結帳包中獲取，以完善報告論述。',
    },
    {
      aiName: 'System',
      role: '最終答案',
      content:
        '報告整合完成，所有編輯改進已套用。四位審閱者達成共識。執行摘要以營收里程碑開篇，市場定位段落已加入，單位經濟數據缺口已提交財務團隊補充。文件已準備好供利益相關者審閱。',
    },
  ],
  debate: [
    {
      aiName: 'ChatGPT',
      role: '方案 A',
      content:
        '方案 A——微服務架構：將每個 AI 提供者整合作為獨立服務部署。優點：團隊可獨立部署、根據實際負載擴展各服務（Claude 流量激增時 DeepSeek 可保持閒置）、故障隔離防止級聯故障。不同服務可選用最適合的程式語言——ML 密集任務用 Python，高吞吐量用 Go。預估建置時間：基礎設施加上服務實作需 8-12 週。',
    },
    {
      aiName: 'Claude',
      role: '方案 B',
      content:
        '方案 B——模組化單體架構：建置一個具有清晰內部模組邊界的單一 FastAPI 應用程式。每個 AI 提供者作為擁有獨立介面的模組，以單一單元部署。優點：大幅降低運維複雜度、一個日誌串流和一次部署讓除錯更容易、在了解擴展需求之前可以快速迭代。大多數系統永遠不會達到需要微服務額外開銷的規模。預估建置：3-5 週。',
    },
    {
      aiName: 'Gemini',
      role: '優缺點分析',
      content:
        '權衡分析：微服務在長期可擴展性和團隊自主性方面勝出，但從第一天起就引入了服務網格複雜性、分散式追蹤開銷和服務間延遲。單體架構在開發速度和運維簡易性方面勝出——對於需求每週都在變化的早期產品至關重要。關鍵決定因素是團隊規模：少於 10 位工程師且無專職 DevOps 的情況下，單體架構的交付風險明顯更低。',
    },
    {
      aiName: 'System',
      role: '最終建議',
      content:
        '建議：從模組化單體架構開始。只有當特定模組展現出真正的需求時才提取服務——高個別負載、獨立的部署節奏或不同的團隊所有權。這與該階段團隊的行業最佳實踐一致，在不進行過早基礎設施投資的情況下保留了未來擴展的可能性。',
    },
  ],
}

const RESPONSES_EN: Record<ConversationMode, AIResponse[]> = {
  code_debug: [
    {
      aiName: 'ChatGPT',
      role: 'Initial Analysis',
      content:
        "I've analyzed the traceback and found the root cause. The issue is in `process_data()` — you're iterating over a list while modifying it in-place, causing items to be skipped. The for-loop captures a reference to the original list, so deletions shift indices during iteration. I recommend building a new filtered list using a list comprehension instead of mutating the original data structure.",
    },
    {
      aiName: 'Claude',
      role: 'Code Refactor',
      content:
        "ChatGPT's diagnosis is correct. Here's the refactored solution: `processed = [transform(item) for item in data if is_valid(item)]`. The list comprehension eliminates the mutation problem and is more idiomatic Python. I also noticed `transform()` is called twice in the original — once in the condition and once in the body — doubling your processing time. The comprehension calls it only once per valid item, which is both correct and efficient.",
    },
    {
      aiName: 'Gemini',
      role: 'Edge Case Review',
      content:
        "Adding edge case coverage: if `data` contains `None` values, `transform()` will raise a TypeError. Add a guard: `[transform(item) for item in data if item is not None and is_valid(item)]`. Also, if the dataset is large, a generator expression uses significantly less memory than a full list. For very large datasets, consider chunked processing with `itertools.islice` to keep memory usage bounded regardless of input size.",
    },
    {
      aiName: 'DeepSeek',
      role: 'Logic Verification',
      content:
        'Logic verified. The list comprehension is O(n) time and O(n) space — optimal for this transformation. If `is_valid()` involves expensive I/O or repeated computation, caching with `functools.lru_cache` would help. Test coverage should include: empty list, all-None input, all-invalid items, and mixed valid/invalid data. These four cases cover the complete decision tree of the corrected function.',
    },
    {
      aiName: 'System',
      role: 'Final Answer',
      content:
        'Consensus reached across all four reviewers. Fix: list comprehension with None guard. Claude Code is applying the patch to `src/data_processor.py`. All test cases specified by DeepSeek have been added to the test suite.',
    },
  ],
  report: [
    {
      aiName: 'ChatGPT',
      role: 'Initial Draft',
      content:
        'Draft structure for Q4 Financial Performance Report: Executive Summary with 23% revenue growth year-over-year as the headline metric. Sections: Revenue Analysis (breakdown by product line and geography), Cost Structure Review (headcount growth vs. efficiency ratios), Q4 Milestones (product launches and key partnerships), and 2025 Outlook with three scenarios — conservative 15%, base 25%, and optimistic 35% growth projections for the board.',
    },
    {
      aiName: 'Claude',
      role: 'Editorial Refinement',
      content:
        "Structure is solid. Improving executive summary for clarity: lead with the revenue milestone number, follow with strategic implication, then supporting metrics. Removed passive voice throughout — 'revenue grew' instead of 'revenue growth was recorded'. Revised the Outlook section to present the base case as primary with upside and downside as footnotes rather than equal scenarios. Executives make faster decisions with a clear recommended view.",
    },
    {
      aiName: 'Gemini',
      role: 'Market Context',
      content:
        "Market context to strengthen the narrative: Q4 industry benchmark shows the sector averaged 14% revenue growth. The company's 23% result is 64% above market average — a strong competitive positioning statement. Nearest competitors reported 18%, 12%, and 9% respectively. Recommend adding a 'Market Position' paragraph between Revenue Analysis and Cost Structure that contextualizes performance relative to the competitive landscape.",
    },
    {
      aiName: 'DeepSeek',
      role: 'Structure Audit',
      content:
        'Report structure review complete. One gap identified: the Cost Structure section lacks unit economics — cost per acquired customer or gross margin percentage would anchor the narrative for sophisticated readers. Without it, readers cannot assess whether growth is profitable or subsidized. Recommend adding CAC and LTV data for the two largest customer segments, available from the finance team Q4 close package.',
    },
    {
      aiName: 'System',
      role: 'Final Answer',
      content:
        'Report integrated with all editorial improvements applied. Four-reviewer consensus achieved. Executive Summary leads with revenue milestone, Market Position section added, unit economics gap flagged for finance team input. Document is ready for stakeholder review.',
    },
  ],
  debate: [
    {
      aiName: 'ChatGPT',
      role: 'Proposal A',
      content:
        'Proposal A — Microservices: Deploy each AI provider integration as an independent service. Benefits: teams deploy independently, scale individual services by actual load (Claude traffic may spike while DeepSeek is idle), and failure isolation prevents cascade failures. Best-fit languages per service — Python for ML-heavy tasks, Go for high throughput. Estimated build: 8–12 weeks for infrastructure plus service implementations.',
    },
    {
      aiName: 'Claude',
      role: 'Proposal B',
      content:
        'Proposal B — Modular Monolith: Build as a single FastAPI application with clean internal module boundaries. Each AI provider is a module with its own interface, deployed as one unit. Benefits: dramatically lower operational complexity, easier debugging with one log stream and one deploy, and faster iteration before scaling requirements are understood. Most systems never reach the scale that justifies microservices overhead. Estimated build: 3–5 weeks.',
    },
    {
      aiName: 'Gemini',
      role: 'Trade-off Analysis',
      content:
        'Trade-off analysis: Microservices wins on long-term scalability and team autonomy, but introduces service mesh complexity, distributed tracing overhead, and inter-service latency from day one. Monolith wins on development velocity and operational simplicity — critical for an early-stage product where requirements change weekly. Key factor is team size: under 10 engineers with no dedicated DevOps, the monolith carries significantly lower delivery risk.',
    },
    {
      aiName: 'System',
      role: 'Final Answer',
      content:
        'Recommendation: begin with the Modular Monolith. Extract services only when a specific module demonstrates genuine need — high individual load, separate deployment cadence, or distinct team ownership. This aligns with industry best practice for teams at this stage and preserves optionality without premature infrastructure investment.',
    },
  ],
}

export const RESPONSES: Record<Language, Record<ConversationMode, AIResponse[]>> = {
  zh: RESPONSES_ZH,
  en: RESPONSES_EN,
}

export const WORKFLOW_STEPS: Record<Language, Record<ConversationMode, { aiName: string; role: string }[]>> = {
  zh: {
    code_debug: [
      { aiName: 'ChatGPT', role: '初步分析' },
      { aiName: 'Claude', role: '程式重構' },
      { aiName: 'Gemini', role: '邊界案例審查' },
      { aiName: 'DeepSeek', role: '邏輯驗證' },
      { aiName: 'System', role: '最終答案' },
    ],
    report: [
      { aiName: 'ChatGPT', role: '初稿撰寫' },
      { aiName: 'Claude', role: '文案優化' },
      { aiName: 'Gemini', role: '市場背景補充' },
      { aiName: 'DeepSeek', role: '結構審查' },
      { aiName: 'System', role: '最終答案' },
    ],
    debate: [
      { aiName: 'ChatGPT', role: '方案 A' },
      { aiName: 'Claude', role: '方案 B' },
      { aiName: 'Gemini', role: '優缺點分析' },
      { aiName: 'System', role: '最終建議' },
    ],
  },
  en: {
    code_debug: [
      { aiName: 'ChatGPT', role: 'Initial Analysis' },
      { aiName: 'Claude', role: 'Code Refactor' },
      { aiName: 'Gemini', role: 'Edge Case Review' },
      { aiName: 'DeepSeek', role: 'Logic Verification' },
      { aiName: 'System', role: 'Final Answer' },
    ],
    report: [
      { aiName: 'ChatGPT', role: 'Initial Draft' },
      { aiName: 'Claude', role: 'Editorial Refinement' },
      { aiName: 'Gemini', role: 'Market Context' },
      { aiName: 'DeepSeek', role: 'Structure Audit' },
      { aiName: 'System', role: 'Final Answer' },
    ],
    debate: [
      { aiName: 'ChatGPT', role: 'Proposal A' },
      { aiName: 'Claude', role: 'Proposal B' },
      { aiName: 'Gemini', role: 'Trade-off Analysis' },
      { aiName: 'System', role: 'Final Answer' },
    ],
  },
}

export function getResponses(lang: Language, mode: ConversationMode): AIResponse[] {
  return RESPONSES[lang][mode]
}

export function getWorkflowSteps(lang: Language, mode: ConversationMode): { aiName: string; role: string }[] {
  return WORKFLOW_STEPS[lang][mode]
}

const makeMessage = (
  id: string,
  aiName: string,
  role: string,
  content: string,
  tsOffset: number
) => ({
  id,
  type: 'ai' as const,
  aiName: aiName as import('@/types').AIName,
  aiRole: role,
  content,
  timestamp: Date.now() - tsOffset,
  isStreaming: false,
})

export function getDemoConversations(lang: Language): import('@/types').Conversation[] {
  const zh = lang === 'zh'
  return [
    {
      id: 'conv-1',
      title: zh ? 'Python 除錯工作階段' : 'Python Debug Session',
      mode: 'code_debug',
      preview: zh ? '我的 Python 腳本在處理列表時出現了...' : "I'm getting a bug in my Python script...",
      messages: [
        {
          id: 'u1',
          type: 'user',
          content: zh
            ? '我的 Python 腳本在處理列表時出現了一個 bug，部分項目被跳過了。追蹤記錄顯示：process_data() 函數第 47 行出現 IndexError。問題似乎是在迭代過程中修改了列表。'
            : "I'm getting a bug in my Python script where some items are being skipped when I process a list. Here's the traceback: IndexError at line 47 in process_data(). The list is being modified while iterating.",
          timestamp: Date.now() - 300000,
          isStreaming: false,
        },
        ...RESPONSES[lang].code_debug.map((r, i) =>
          makeMessage(`m1-${i}`, r.aiName, r.role, r.content, 240000 - i * 30000)
        ),
      ],
    },
    {
      id: 'conv-2',
      title: zh ? 'Q4 報告生成' : 'Q4 Report Generation',
      mode: 'report',
      preview: zh ? '你能幫我整理一份 Q4 財務業績報告嗎...' : 'Can you help me put together the Q4 report...',
      messages: [
        {
          id: 'u2',
          type: 'user',
          content: zh
            ? '你能幫我整理一份給高管團隊的第四季財務業績報告嗎？我們實現了年增 23% 的營收增長，明天的董事會議前需要準備好。'
            : 'Can you help me put together the Q4 financial performance report for the executive team? We hit 23% revenue growth year-over-year and I need it ready for the board meeting tomorrow.',
          timestamp: Date.now() - 600000,
          isStreaming: false,
        },
        ...RESPONSES[lang].report.map((r, i) =>
          makeMessage(`m2-${i}`, r.aiName, r.role, r.content, 540000 - i * 40000)
        ),
      ],
    },
    {
      id: 'conv-3',
      title: zh ? '架構決策討論' : 'Architecture Decision',
      mode: 'debate',
      preview: zh ? '我們應該選擇微服務架構還是單體架構...' : 'Should we build our backend as microservices...',
      messages: [
        {
          id: 'u3',
          type: 'user',
          content: zh
            ? '我們的後端應該選擇微服務架構還是單體架構？我們是一個剛起步的 8 人工程師團隊，從第一天起就需要支援多個 AI 提供者整合。'
            : "Should we build our backend as microservices or a monolith? We're a team of 8 engineers just starting out, and we need to support multiple AI provider integrations from day one.",
          timestamp: Date.now() - 900000,
          isStreaming: false,
        },
        ...RESPONSES[lang].debate.map((r, i) =>
          makeMessage(`m3-${i}`, r.aiName, r.role, r.content, 840000 - i * 50000)
        ),
      ],
    },
  ]
}

export const DEMO_CONVERSATIONS = getDemoConversations('zh')
