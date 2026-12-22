export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'
import { hasuraQuery } from '@/lib/hasura/server'
import { archiveAuditOf } from '@/lib/auditServer'
import { AuditFields } from '@/components/AuditCells'
import { PURCHASE_CANCELLATION_BY_ID_QUERY } from '@/lib/hasura/queries'
import { ItemLedgerLink, PurchaseLineLink } from '@/components/ReportLinks'

interface PurchaseCancellationItem {
  id: string
  purchase_line_id: string | null
  item_master_id: string | null
  item_name: string | null
  material_type_name: string | null
  size_label: string | null
  quantity: number
  rate: number | null
  amount: number | null
}

interface PurchaseCancellationDetail {
  id: string
  bill_number: string
  bill_date: string
  notes: string | null
  company_name: string | null
  warehouse_name: string | null
  supplier_name: string | null
  cancelled_at: string | null
  cancelled_notes: string | null
  purged_at: string
  purchase_cancellation_items: PurchaseCancellationItem[]
}

export default async function PurchaseCancellationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await hasuraQuery(PURCHASE_CANCELLATION_BY_ID_QUERY, { id })
  const record: PurchaseCancellationDetail | null = result.purchase_cancellations_by_pk
  const audit = await archiveAuditOf(result.purchase_cancellations_by_pk)
  if (!record) notFound()

  const items = record.purchase_cancellation_items ?? []
  const totalQty = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0)
  const totalAmt = items.reduce((s, i) => s + (Number(i.amount) || 0), 0)

  return (
    <div className="w-full max-w-[1920px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <Link href="/purchase-cancellations" className="text-[0.9375rem] text-blue-600 hover:underline mb-1 inline-flex items-center gap-1">
            <ArrowLeft className="h-4 w-4 shrink-0" /> Purchase Cancellations
          </Link>
          <h1 className="text-[1.4375rem] font-bold text-gray-400 line-through">Bill #{record.bill_number}</h1>
        </div>
        <span className="px-3 py-1 rounded-full text-[0.9375rem] font-semibold bg-gray-100 text-gray-600 border border-gray-300">
          Purged
        </span>
      </div>

      {/* Bill Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 opacity-80">
        <h2 className="text-[1.0625rem] font-semibold text-gray-900 mb-4">Bill Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Bill Number</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1 line-through">{record.bill_number}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Date</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{formatDate(record.bill_date)}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Supplier</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{record.supplier_name ?? '—'}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Company</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{record.company_name ?? '—'}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Warehouse</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{record.warehouse_name ?? '—'}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Cancelled On</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{record.cancelled_at ? formatDate(record.cancelled_at) : '—'}</p></div>
          <div><p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Purged On</p>
            <p className="text-[0.8125rem] font-medium text-gray-700 mt-1">{formatDate(record.purged_at)}</p></div>
          <AuditFields audit={audit} labelClassName="text-[0.6875rem] text-gray-500 uppercase tracking-wide" valueClassName="text-[0.8125rem] font-medium text-gray-700 mt-1" />
          {record.cancelled_notes && (
            <div className="col-span-2 md:col-span-3">
              <p className="text-[0.6875rem] text-gray-500 uppercase tracking-wide">Cancellation Reason</p>
              <p className="text-[0.8125rem] text-gray-700 mt-1">{record.cancelled_notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 opacity-80">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-[1.1875rem] font-semibold text-gray-900">Line Items</h2>
        </div>
        <div className="overflow-auto max-h-[70vh]">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-2 text-left text-[0.6875rem] font-medium text-gray-500 uppercase">#</th>
                <th className="px-3 py-2 text-left text-[0.6875rem] font-medium text-gray-500 uppercase">Line ID</th>
                <th className="px-3 py-2 text-left text-[0.6875rem] font-medium text-gray-500 uppercase">Item</th>
                <th className="px-3 py-2 text-left text-[0.6875rem] font-medium text-gray-500 uppercase">Material</th>
                <th className="px-3 py-2 text-left text-[0.6875rem] font-medium text-gray-500 uppercase">Size</th>
                <th className="px-3 py-2 text-right text-[0.6875rem] font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-3 py-2 text-right text-[0.6875rem] font-medium text-gray-500 uppercase">Rate</th>
                <th className="px-3 py-2 text-right text-[0.6875rem] font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-400">No line items.</td></tr>
              ) : items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-500">{idx + 1}</td>
                  <td className="px-3 py-2 text-[0.8125rem] font-mono text-gray-500">
                    <PurchaseLineLink lineId={item.purchase_line_id} className="text-blue-600 hover:underline" />
                  </td>
                  <td className="px-3 py-2 text-[0.8125rem] font-medium text-gray-700">
                    <ItemLedgerLink itemMasterId={item.item_master_id} fromDate={record.bill_date} className="text-gray-700 hover:text-blue-700 hover:underline">
                      {item.item_name || '—'}
                    </ItemLedgerLink>
                  </td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-600">{item.material_type_name || '—'}</td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-600">{item.size_label || '—'}</td>
                  <td className="px-3 py-2 text-right text-gray-700">{Number(item.quantity).toFixed(3)}</td>
                  <td className="px-3 py-2 text-right text-gray-700">{item.rate ? formatCurrency(Number(item.rate)) : '—'}</td>
                  <td className="px-3 py-2 text-right font-medium text-gray-700">{item.amount ? formatCurrency(Number(item.amount)) : '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t-2 border-gray-200">
              <tr>
                <td colSpan={5} className="px-3 py-2 text-[0.8125rem] font-semibold text-gray-900 text-right">Totals</td>
                <td className="px-3 py-2 text-right font-bold text-gray-700">{totalQty.toFixed(3)}</td>
                <td></td>
                <td className="px-3 py-2 text-right font-bold text-blue-700">{formatCurrency(totalAmt)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <Link href="/purchase-cancellations"
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-[0.9375rem] font-medium rounded-lg border border-gray-300 hover:bg-gray-50">
        <ArrowLeft className="h-4 w-4 shrink-0" /> Back to Cancellations
      </Link>
    </div>
  )
}
