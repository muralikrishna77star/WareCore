import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/auth/session'
import { hasuraRunSql } from '@/lib/hasura/server'

const ALLOWED_ROLES = new Set(['admin', 'developer', 'company_manager'])
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await verifySessionCookie(request)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!ALLOWED_ROLES.has(session.role)) {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
  }

  const { id } = await params

  // Validate UUID to prevent SQL injection before embedding in SQL
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: 'Invalid job work order ID' }, { status: 400 })
  }

  const body = await request.json().catch(() => ({}))
  const notes: string | null = typeof body.notes === 'string' && body.notes.trim()
    ? body.notes.trim()
    : null

  // Escape user text for safe SQL embedding (double single-quotes)
  const sqlNotes = notes ? `'${notes.replace(/'/g, "''")}'` : 'NULL'
  // Who deleted it, for Job Work Cancellations (migration 184). Checked as a
  // UUID before being embedded, like the order id.
  const sqlCancelledBy = UUID_RE.test(session.userId) ? `'${session.userId}'::uuid` : 'NULL::uuid'
  const sql = `SELECT delete_job_work_order('${id}'::uuid, ${sqlNotes}::text, ${sqlCancelledBy})`

  try {
    const result = await hasuraRunSql(sql)
    // result.result is [["delete_job_work_order"], ["<json>"]]
    const json = JSON.parse(result.result?.[1]?.[0] ?? '{}') as {
      success: boolean
      error?: string
    }
    if (!json.success) {
      return NextResponse.json({ error: json.error ?? 'Delete failed' }, { status: 400 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[delete-job-work]', err)
    const message = err instanceof Error ? err.message : 'Delete failed'
    // delete_job_work_order() pre-checks the known links (transfers, onward
    // job work) with business messages; this only covers a link it doesn't
    // know about yet, so the user never sees raw constraint text.
    if (/violates foreign key constraint/i.test(message)) {
      return NextResponse.json(
        { error: 'This order cannot be deleted because other records still refer to it (for example a transfer or a later job work order). Remove those first, then delete this order.' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
