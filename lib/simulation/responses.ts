import type { AIResponse, Conversation, ConversationMode } from '@/types'

export const RESPONSES: Record<ConversationMode, AIResponse[]> = {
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

export const WORKFLOW_STEPS: Record<ConversationMode, { aiName: string; role: string }[]> = {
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
}

const makeMessage = (id: string, aiName: string, role: string, content: string, tsOffset: number) => ({
  id,
  type: 'ai' as const,
  aiName: aiName as import('@/types').AIName,
  aiRole: role,
  content,
  timestamp: Date.now() - tsOffset,
  isStreaming: false,
})

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Python Debug Session',
    mode: 'code_debug',
    preview: "I'm getting a bug in my Python script...",
    messages: [
      {
        id: 'u1',
        type: 'user',
        content:
          "I'm getting a bug in my Python script where some items are being skipped when I process a list. Here's the traceback: IndexError at line 47 in process_data(). The list is being modified while iterating.",
        timestamp: Date.now() - 300000,
        isStreaming: false,
      },
      ...RESPONSES.code_debug.map((r, i) =>
        makeMessage(`m1-${i}`, r.aiName, r.role, r.content, 240000 - i * 30000)
      ),
    ],
  },
  {
    id: 'conv-2',
    title: 'Q4 Report Generation',
    mode: 'report',
    preview: 'Can you help me put together the Q4 report...',
    messages: [
      {
        id: 'u2',
        type: 'user',
        content:
          'Can you help me put together the Q4 financial performance report for the executive team? We hit 23% revenue growth year-over-year and I need it ready for the board meeting tomorrow.',
        timestamp: Date.now() - 600000,
        isStreaming: false,
      },
      ...RESPONSES.report.map((r, i) =>
        makeMessage(`m2-${i}`, r.aiName, r.role, r.content, 540000 - i * 40000)
      ),
    ],
  },
  {
    id: 'conv-3',
    title: 'Architecture Decision',
    mode: 'debate',
    preview: 'Should we build our backend as microservices...',
    messages: [
      {
        id: 'u3',
        type: 'user',
        content:
          "Should we build our backend as microservices or a monolith? We're a team of 8 engineers just starting out, and we need to support multiple AI provider integrations from day one.",
        timestamp: Date.now() - 900000,
        isStreaming: false,
      },
      ...RESPONSES.debate.map((r, i) =>
        makeMessage(`m3-${i}`, r.aiName, r.role, r.content, 840000 - i * 50000)
      ),
    ],
  },
]
