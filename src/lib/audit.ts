// Who keyed a record in and who last changed it — the Created, Created By,
// Modified and Modified By columns on listings, the record preview and the
// full view pages. Safe to import in the browser; the database lookups live
// in auditServer.ts.
//
// What counts as "Modified" differs by record, because the tables don't all
// keep the same columns:
//  - Purchase bills, sales and job work orders: only when updated_by is set,
//    i.e. a person saved an edit. updated_at alone also moves when the system
//    touches the row (status triggers, stock postings), so it isn't shown.
//  - Sales returns can't be edited, only cancelled: the cancellation is the
//    change, so cancelled_at / cancelled_by are shown.
//  - Transfers keep no updated_by: a change of status (received, cancelled)
//    shows its time, and the person is not recorded.

import type { ReferenceType } from './reference'
import { formatDateTime } from './dates'

export type RawAudit = {
  created_at?: string | null
  created_by?: string | null
  updated_at?: string | null
  updated_by?: string | null
  cancelled_at?: string | null
  cancelled_by?: string | null
}

/** User ids still unresolved — what normalizeAudit gives. */
export type AuditIds = {
  createdAt: string | null
  createdById: string | null
  modifiedAt: string | null
  modifiedById: string | null
}

/** Ready to show: names instead of user ids. Times stay ISO, format with formatDateTime. */
export type AuditDisplay = {
  createdAt: string | null
  createdBy: string | null
  modifiedAt: string | null
  modifiedBy: string | null
}

// A transfer's updated_at is set on insert too, a moment after created_at.
const TRANSFER_CHANGE_GAP_MS = 60_000

export function normalizeAudit(type: ReferenceType, raw: RawAudit | null | undefined): AuditIds {
  const createdAt = raw?.created_at ?? null
  const createdById = raw?.created_by ?? null
  if (!raw) return { createdAt, createdById, modifiedAt: null, modifiedById: null }

  if (type === 'sale_return') {
    return { createdAt, createdById, modifiedAt: raw.cancelled_at ?? null, modifiedById: raw.cancelled_at ? raw.cancelled_by ?? null : null }
  }
  if (type === 'transfer') {
    const created = createdAt ? Date.parse(createdAt.replace(' ', 'T')) : NaN
    const updated = raw.updated_at ? Date.parse(raw.updated_at.replace(' ', 'T')) : NaN
    const changed = Number.isFinite(created) && Number.isFinite(updated) && updated - created > TRANSFER_CHANGE_GAP_MS
    return { createdAt, createdById, modifiedAt: changed ? raw.updated_at ?? null : null, modifiedById: null }
  }
  return {
    createdAt,
    createdById,
    modifiedAt: raw.updated_by ? raw.updated_at ?? null : null,
    modifiedById: raw.updated_by ?? null,
  }
}

/** Fields a cancellation archive copies from the original record (migration 183). */
export type ArchiveRawAudit = {
  original_created_at?: string | null
  original_created_by?: string | null
  original_updated_at?: string | null
  original_updated_by?: string | null
}

/**
 * Audit of an archived (cancelled / purged) record: the original's Created
 * and its last saved edit. Archives made before migration 183 have none.
 */
export function normalizeArchiveAudit(raw: ArchiveRawAudit | null | undefined): AuditIds {
  return normalizeAudit('purchase_bill', {
    created_at: raw?.original_created_at ?? null,
    created_by: raw?.original_created_by ?? null,
    updated_at: raw?.original_updated_at ?? null,
    updated_by: raw?.original_updated_by ?? null,
  })
}

export function auditIdsOf(a: AuditIds): string[] {
  return [a.createdById, a.modifiedById].filter((x): x is string => !!x)
}

export function toAuditDisplay(a: AuditIds, names: Map<string, string>): AuditDisplay {
  return {
    createdAt: a.createdAt,
    createdBy: a.createdById ? names.get(a.createdById) ?? null : null,
    modifiedAt: a.modifiedAt,
    modifiedBy: a.modifiedById ? names.get(a.modifiedById) ?? null : null,
  }
}

export const AUDIT_LABELS = ['Created', 'Created By', 'Modified', 'Modified By'] as const

/** The four values as text, in AUDIT_LABELS order. Blank parts read '—'. */
export function auditTexts(a: AuditDisplay | null | undefined): [string, string, string, string] {
  return [
    formatDateTime(a?.createdAt, '—'),
    a?.createdBy || '—',
    formatDateTime(a?.modifiedAt, '—'),
    a?.modifiedBy || '—',
  ]
}

/** Columns for an Excel export, keyed by label. Blank parts are empty cells. */
export function auditExportColumns(a: AuditDisplay | null | undefined): Record<(typeof AUDIT_LABELS)[number], string> {
  return {
    'Created': formatDateTime(a?.createdAt),
    'Created By': a?.createdBy || '',
    'Modified': formatDateTime(a?.modifiedAt),
    'Modified By': a?.modifiedBy || '',
  }
}

/** Sort keys for the four columns: ISO times sort as text, names case-blind. */
export const auditSortValues: Record<'created_on' | 'created_by' | 'modified_on' | 'modified_by', (a: AuditDisplay | null | undefined) => string | null> = {
  created_on: (a) => a?.createdAt ?? null,
  created_by: (a) => a?.createdBy?.toLowerCase() ?? null,
  modified_on: (a) => a?.modifiedAt ?? null,
  modified_by: (a) => a?.modifiedBy?.toLowerCase() ?? null,
}
