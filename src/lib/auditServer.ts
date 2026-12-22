// Server side of the Created / Modified audit columns (see audit.ts): looks
// up user names, and fetches the audit fields of records by reference.

import { hasuraQuery } from '@/lib/hasura/server'
import {
  USER_NAMES_BY_IDS_QUERY,
  JOB_WORK_ORDERS_AUDIT_LOOKUP_QUERY,
  PURCHASE_BILLS_AUDIT_LOOKUP_QUERY,
  DISPATCH_ORDERS_AUDIT_LOOKUP_QUERY,
  TRANSFERS_AUDIT_LOOKUP_QUERY,
  SALE_RETURNS_AUDIT_LOOKUP_QUERY,
} from '@/lib/hasura/queries'
import type { ReferenceType } from '@/lib/reference'
import { normalizeAudit, normalizeArchiveAudit, auditIdsOf, toAuditDisplay, type RawAudit, type ArchiveRawAudit, type AuditDisplay, type AuditIds } from '@/lib/audit'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** id → name for the given user ids (blanks and duplicates ignored). */
export async function loadUserNames(ids: Iterable<string | null | undefined>): Promise<Map<string, string>> {
  const unique = Array.from(new Set(Array.from(ids).filter((x): x is string => !!x && UUID_RE.test(x))))
  if (unique.length === 0) return new Map()
  const res = await hasuraQuery(USER_NAMES_BY_IDS_QUERY, { ids: unique }, { suppressError: true })
  const users: { id: string; full_name: string | null; email: string | null }[] = res?.user_profiles ?? []
  return new Map(users.map((u) => [u.id, u.full_name || u.email || 'Unknown user']))
}

/**
 * Adds `audit` to rows a listing query already fetched with their audit
 * fields (created_at, created_by, updated_at, updated_by …).
 */
export async function withAudit<T extends object>(type: ReferenceType, rows: T[]): Promise<(T & { audit: AuditDisplay })[]> {
  return attach(rows, rows.map((r) => normalizeAudit(type, r as RawAudit)))
}

/** Same for cancellation archives, from their original_* columns (migration 183). */
export async function withArchiveAudit<T extends object>(rows: T[]): Promise<(T & { audit: AuditDisplay })[]> {
  return attach(rows, rows.map((r) => normalizeArchiveAudit(r as ArchiveRawAudit)))
}

/** Audit for one archived record. */
export async function archiveAuditOf(raw: ArchiveRawAudit | null | undefined): Promise<AuditDisplay> {
  const ids = normalizeArchiveAudit(raw)
  return toAuditDisplay(ids, await loadUserNames(auditIdsOf(ids)))
}

async function attach<T extends object>(rows: T[], ids: AuditIds[]): Promise<(T & { audit: AuditDisplay })[]> {
  const names = await loadUserNames(ids.flatMap(auditIdsOf))
  return rows.map((r, i) => ({ ...r, audit: toAuditDisplay(ids[i], names) }))
}

/** Audit for one record already loaded with its audit fields. */
export async function auditOf(type: ReferenceType, raw: RawAudit | null | undefined): Promise<AuditDisplay> {
  const ids = normalizeAudit(type, raw)
  return toAuditDisplay(ids, await loadUserNames(auditIdsOf(ids)))
}

const LOOKUP: Record<ReferenceType, { query: string; key: string }> = {
  purchase_bill: { query: PURCHASE_BILLS_AUDIT_LOOKUP_QUERY, key: 'purchase_bills' },
  dispatch: { query: DISPATCH_ORDERS_AUDIT_LOOKUP_QUERY, key: 'dispatch_orders' },
  job_work: { query: JOB_WORK_ORDERS_AUDIT_LOOKUP_QUERY, key: 'job_work_orders' },
  transfer: { query: TRANSFERS_AUDIT_LOOKUP_QUERY, key: 'transfers' },
  sale_return: { query: SALE_RETURNS_AUDIT_LOOKUP_QUERY, key: 'sale_returns' },
}

/**
 * Audit of the source records behind a set of references (e.g. stock ledger
 * rows), keyed `${type}|${id}` — one query per record type, one for names.
 */
export async function loadAuditByRef(refs: { type: ReferenceType; id: string }[]): Promise<Map<string, AuditDisplay>> {
  const idsByType = new Map<ReferenceType, Set<string>>()
  for (const r of refs) {
    if (!UUID_RE.test(r.id) || !LOOKUP[r.type]) continue
    if (!idsByType.has(r.type)) idsByType.set(r.type, new Set())
    idsByType.get(r.type)!.add(r.id)
  }

  const fetched = await Promise.all(
    Array.from(idsByType.entries()).map(async ([type, ids]) => {
      const { query, key } = LOOKUP[type]
      const res = await hasuraQuery(query, { ids: Array.from(ids) }, { suppressError: true })
      const rows: (RawAudit & { id: string })[] = res?.[key] ?? []
      return rows.map((row) => ({ ref: `${type}|${row.id}`, ids: normalizeAudit(type, row) }))
    })
  )
  const flat: { ref: string; ids: AuditIds }[] = fetched.flat()
  const names = await loadUserNames(flat.flatMap((f) => auditIdsOf(f.ids)))
  return new Map(flat.map((f) => [f.ref, toAuditDisplay(f.ids, names)]))
}
