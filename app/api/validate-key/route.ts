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
