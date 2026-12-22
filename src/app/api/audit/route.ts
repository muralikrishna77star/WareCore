import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/auth/session'
import { isReferenceType, type ReferenceType } from '@/lib/reference'
import { loadAuditByRef } from '@/lib/auditServer'

const MAX_REFS = 500

/**
 * Created / Created By / Modified / Modified By of the records behind a set
 * of references, for screens drawn in the browser (the dashboard's Recent
 * Activity). Body: { refs: [{ type, id }] }. Answer: { audit: { "type|id": AuditDisplay } }.
 */
export async function POST(request: NextRequest) {
  const session = await verifySessionCookie(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const input: unknown[] = Array.isArray(body?.refs) ? body.refs : []
  const refs = input
    .filter((r): r is { type: ReferenceType; id: string } =>
      !!r && typeof r === 'object' && isReferenceType((r as { type?: unknown }).type) && typeof (r as { id?: unknown }).id === 'string')
    .slice(0, MAX_REFS)

  try {
    const audit = await loadAuditByRef(refs)
    return NextResponse.json({ audit: Object.fromEntries(audit) })
  } catch (err) {
    console.error('[audit]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed to load audit' }, { status: 500 })
  }
}
