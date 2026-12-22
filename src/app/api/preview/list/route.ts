import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie } from '@/lib/auth/session'
import { hasuraQuery } from '@/lib/hasura/server'
import {
  PURCHASE_BILLS_QUERY,
  DISPATCH_ORDERS_QUERY,
  JOB_WORK_ORDERS_QUERY,
  TRANSFERS_QUERY,
  CURRENT_STOCK_QUERY,
  JOB_WORK_TRANSFERS_FOR_ITEM_QUERY,
} from '@/lib/hasura/queries'
import { formatDate } from '@/lib/utils'
import { withAudit, loadAuditByRef } from '@/lib/auditServer'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const fmtQ = (n: unknown) => Number(n || 0).toFixed(3)
const fmtAmt = (n: unknown) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

const CATEGORIES = ['purchase_bills', 'transfers_pending', 'job_work_active', 'dispatches', 'stock', 'job_work_transfers_for_item'] as const
type Category = (typeof CATEGORIES)[number]

interface PurchaseBillRow {
  id: string
  bill_number: string
  bill_date: string
  status: string
  total_amount: number | string | null
  suppliers?: { name?: string | null } | null
  created_at?: string | null
  created_by?: string | null
  updated_at?: string | null
  updated_by?: string | null
}

interface TransferRow {
  id: string
  transfer_date: string
  status: string
  from_warehouse?: { name?: string | null } | null
  to_warehouse?: { name?: string | null } | null
  created_at?: string | null
  created_by?: string | null
  updated_at?: string | null
}

interface JobWorkOrderRow {
  id: string
  reference_number: string
  dispatch_date: string
  status: string
  suppliers?: { name?: string | null } | null
  created_at?: string | null
  created_by?: string | null
  updated_at?: string | null
  updated_by?: string | null
}

interface DispatchItemRow {
  amount: number | string | null
}

interface DispatchOrderRow {
  id: string
  dispatch_date: string
  status: string
  invoice_number?: string | null
  sale_ref_id?: string | null
  customers?: { name?: string | null } | null
  dispatch_items?: DispatchItemRow[]
  created_at?: string | null
  created_by?: string | null
  updated_at?: string | null
  updated_by?: string | null
}

interface StockRow {
  material_type_name: string
  size_label: string | null
  company_name: string
  warehouse_name: string
  current_stock: number | string
  unit: string | null
}

interface JobWorkTransferItemRow {
  id: string
  item_name?: string | null
  purchase_line_id?: string | null
  quantity_transferred: number | string
  unit: string | null
  job_work_transfer?: {
    id: string
    transfer_date: string
    transfer_number: string
    to_vendor?: { name?: string | null } | null
    to_job_work_order?: { id: string; reference_number: string } | null
  } | null
}

async function loadPurchaseBills() {
  const result = await hasuraQuery(PURCHASE_BILLS_QUERY, { where: {} })
  const top = await withAudit('purchase_bill', (result.purchase_bills ?? []).slice(0, 25) as PurchaseBillRow[])
  const rows = top.map((b) => ({
    id: b.id,
    type: 'purchase_bill' as const,
    label: b.bill_number,
    date: formatDate(b.bill_date),
    party: b.suppliers?.name || '—',
    amount: fmtAmt(b.total_amount),
    status: b.status,
    audit: b.audit,
  }))
  return { title: 'Purchase Bills', rows, viewAllUrl: '/bills' }
}

async function loadPendingTransfers() {
  const result = await hasuraQuery(TRANSFERS_QUERY, { where: { status: { _eq: 'pending' } } })
  const top = await withAudit('transfer', (result.transfers ?? []).slice(0, 25) as TransferRow[])
  const rows = top.map((t) => ({
    id: t.id,
    type: 'transfer' as const,
    label: formatDate(t.transfer_date),
    date: formatDate(t.transfer_date),
    party: `${t.from_warehouse?.name || '—'} → ${t.to_warehouse?.name || '—'}`,
    amount: '—',
    status: t.status,
    audit: t.audit,
  }))
  return { title: 'Pending Transfers', rows, viewAllUrl: '/transfers' }
}

async function loadActiveJobWork() {
  const result = await hasuraQuery(JOB_WORK_ORDERS_QUERY, { where: { status: { _in: ['dispatched', 'partial_return'] } } })
  const top = await withAudit('job_work', (result.job_work_orders ?? []).slice(0, 25) as JobWorkOrderRow[])
  const rows = top.map((o) => ({
    id: o.id,
    type: 'job_work' as const,
    label: o.reference_number,
    date: formatDate(o.dispatch_date),
    party: o.suppliers?.name || '—',
    amount: '—',
    status: o.status,
    audit: o.audit,
  }))
  return { title: 'Active Job Work', rows, viewAllUrl: '/jobwork' }
}

async function loadDispatches() {
  const result = await hasuraQuery(DISPATCH_ORDERS_QUERY, { where: { status: { _neq: 'cancelled' } } })
  const top = await withAudit('dispatch', (result.dispatch_orders ?? []).slice(0, 25) as DispatchOrderRow[])
  const rows = top.map((o) => {
    const amount = (o.dispatch_items ?? []).reduce((s: number, i: DispatchItemRow) => s + Number(i.amount || 0), 0)
    return {
      id: o.id,
      type: 'dispatch' as const,
      label: o.invoice_number || o.sale_ref_id || '—',
      date: formatDate(o.dispatch_date),
      party: o.customers?.name || '—',
      amount: fmtAmt(amount),
      status: o.status,
      audit: o.audit,
    }
  })
  return { title: 'Dispatches', rows, viewAllUrl: '/dispatch' }
}

async function loadStock() {
  const result = await hasuraQuery(CURRENT_STOCK_QUERY)
  const rows = (result.v_current_stock ?? []).slice(0, 40).map((s: StockRow, idx: number) => ({
    id: `stock-${idx}`,
    type: null,
    label: `${s.material_type_name}${s.size_label ? ` (${s.size_label})` : ''}`,
    date: '',
    party: `${s.company_name} / ${s.warehouse_name}`,
    amount: `${fmtQ(s.current_stock)} ${s.unit || ''}`.trim(),
    status: '',
  }))
  return { title: 'Current Stock', rows, viewAllUrl: '/inventory' }
}

async function loadJobWorkTransfersForItem(itemId: string) {
  const result = await hasuraQuery(JOB_WORK_TRANSFERS_FOR_ITEM_QUERY, { item_id: itemId })
  const transferItems: JobWorkTransferItemRow[] = result.job_work_transfer_items ?? []
  const auditByRef = await loadAuditByRef(
    transferItems.flatMap((ti) => (ti.job_work_transfer?.to_job_work_order ? [{ type: 'job_work' as const, id: ti.job_work_transfer.to_job_work_order.id }] : []))
  )
  const rows = transferItems.map((ti: JobWorkTransferItemRow) => {
    const destOrder = ti.job_work_transfer?.to_job_work_order
    return {
      id: destOrder?.id || ti.job_work_transfer?.id,
      type: destOrder ? ('job_work' as const) : null,
      label: destOrder?.reference_number || ti.job_work_transfer?.transfer_number || '—',
      date: ti.job_work_transfer?.transfer_date ? formatDate(ti.job_work_transfer.transfer_date) : '—',
      party: ti.job_work_transfer?.to_vendor?.name || '—',
      amount: `${fmtQ(ti.quantity_transferred)} ${ti.unit || ''}`.trim(),
      status: '',
      audit: destOrder ? auditByRef.get(`job_work|${destOrder.id}`) : undefined,
    }
  })
  const itemName = transferItems[0]?.item_name
  const purchaseLine = transferItems[0]?.purchase_line_id
  return {
    title: itemName
      ? `Transferred Out — ${itemName}${purchaseLine ? ` (${purchaseLine})` : ''}`
      : 'Vendor Transfers',
    rows,
    viewAllUrl: '/jobwork',
  }
}

export async function GET(request: NextRequest) {
  const session = await verifySessionCookie(request)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category') as Category | null
  if (!category || !CATEGORIES.includes(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }

  if (category === 'job_work_transfers_for_item') {
    const itemId = searchParams.get('itemId')
    if (!itemId || !UUID_RE.test(itemId)) {
      return NextResponse.json({ error: 'Invalid itemId' }, { status: 400 })
    }
    try {
      const data = await loadJobWorkTransfersForItem(itemId)
      return NextResponse.json({ category, ...data })
    } catch (err) {
      console.error('[preview/list]', err)
      return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed to load list' }, { status: 500 })
    }
  }

  try {
    const loader = {
      purchase_bills: loadPurchaseBills,
      transfers_pending: loadPendingTransfers,
      job_work_active: loadActiveJobWork,
      dispatches: loadDispatches,
      stock: loadStock,
    }[category]
    const data = await loader()
    return NextResponse.json({ category, ...data })
  } catch (err) {
    console.error('[preview/list]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed to load list' }, { status: 500 })
  }
}
