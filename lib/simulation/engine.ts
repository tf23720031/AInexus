import type { ConversationMode } from '@/types'

const CODE_KEYWORDS = ['bug', 'error', 'fix', 'debug', 'code', 'function', 'python', 'crash', 'exception', 'traceback', 'script']
const REPORT_KEYWORDS = ['report', 'draft', 'write', 'summary', 'document', 'analysis', 'essay']
const DEBATE_KEYWORDS = ['vs', 'versus', 'compare', 'which', 'better', 'should i', 'option', 'choose', 'difference']

export function detectMode(input: string): ConversationMode {
  const lower = input.toLowerCase()
  if (DEBATE_KEYWORDS.some((k) => lower.includes(k))) return 'debate'
  if (REPORT_KEYWORDS.some((k) => lower.includes(k))) return 'report'
  if (CODE_KEYWORDS.some((k) => lower.includes(k))) return 'code_debug'
  return 'code_debug'
}

export function streamText(
  text: string,
  onChar: (partial: string) => void,
  onDone: () => void,
  charDelay = 16
): () => void {
  let index = 0
  let partial = ''
  const interval = setInterval(() => {
    if (index >= text.length) {
      clearInterval(interval)
      onDone()
      return
    }
    partial += text[index]
    onChar(partial)
    index++
  }, charDelay)
  return () => clearInterval(interval)
}
