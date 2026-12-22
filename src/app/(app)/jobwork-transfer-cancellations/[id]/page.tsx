export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { hasuraQuery } from '@/lib/hasura/server'
import { archiveAuditOf } from '@/lib/auditServer'
import { AuditFields } from '@/components/AuditCells'
import { JOB_WORK_TRANSFER_CANCELLATION_BY_ID_QUERY } from '@/lib/hasura/queries'
import { ItemLedgerLink, JobWorkLink, PurchaseLineLink, VendorLink } from '@/components/ReportLinks'

interface JobWorkTransferCancellationItem {
  id: string
  item_master_id: string | null
  item_name: string | null
  material_type_name: string | null
  size_label: string | null
  quantity_transferred: number | string | null
  unit: string | null
  purchase_line_id: string | null
}

export default async function JobWorkTransferCancellationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await hasuraQuery(JOB_WORK_TRANSFER_CANCELLATION_BY_ID_QUERY, { id })
  const record = result.job_work_transfer_cancellations_by_pk
  const audit = await archiveAuditOf(record)
  if (!record) notFound()

  const items: JobWorkTransferCancellationItem[] = record.job_work_transfer_cancellation_items ?? []

  return (
    <div className="w-full max-w-[1920px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <Link href="/jobwork-transfer-cancellations" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mb-1">
            <ArrowLeft className="h-4 w-4" /> Job Work Transfer Deletions
          </Link>
          <h1 className="text-2xl font-bold text-gray-400 line-through">
            {record.transfer_number || `Transfer ${id.slice(0, 8)}`}
          </h1>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800 border border-red-200">
          Deleted
        </span>
      </div>

      {/* Transfer Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 opacity-80">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Transfer Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Transfer Date</p>
            <p className="text-sm font-medium text-gray-700 mt-1">{formatDate(record.transfer_date)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">From Order</p>
            <p className="text-sm font-medium text-gray-700 mt-1">
              <JobWorkLink orderId={record.from_job_work_order_id}>{record.from_reference_number ?? '—'}</JobWorkLink>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">From Vendor</p>
            <p className="text-sm font-medium text-gray-700 mt-1">
              <VendorLink vendorId={record.from_vendor_id} fromDate={record.transfer_date}>{record.from_vendor_name ?? '—'}</VendorLink>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">To Order</p>
            {/* Deleted along with the transfer — nothing to link to. */}
            <p className="text-sm font-medium text-gray-700 mt-1">{record.to_reference_number ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">To Vendor</p>
            <p className="text-sm font-medium text-gray-700 mt-1">
              <VendorLink vendorId={record.to_vendor_id} fromDate={record.transfer_date}>{record.to_vendor_name ?? '—'}</VendorLink>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Cancelled On</p>
            <p className="text-sm font-medium text-gray-700 mt-1">{record.cancelled_at ? formatDate(record.cancelled_at) : '—'}</p>
          </div>
          <AuditFields audit={audit} valueClassName="text-sm font-medium text-gray-700 mt-1" />
        </div>
        {record.reason && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Transfer Reason</p>
            <p className="text-sm text-gray-700">{record.reason}</p>
          </div>
        )}
        {record.notes && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Notes</p>
            <p className="text-sm text-gray-700">{record.notes}</p>
          </div>
        )}
        {record.cancelled_notes && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Deletion Reason</p>
            <p className="text-sm text-gray-700">{record.cancelled_notes}</p>
          </div>
        )}
        {record.job_work_cancellation_id && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <Link
              href={`/jobwork-cancellations/${record.job_work_cancellation_id}`}
              className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              View destination order cancellation <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Items Transferred */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 opacity-80">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Items <span className="text-sm font-normal text-gray-500">(Transferred)</span></h2>
        </div>
        <div className="overflow-auto max-h-[70vh]">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Qty Transferred</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchase Line ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr><td colSpan={7} className="px-3 py-8 text-center text-gray-400">No line items.</td></tr>
              ) : items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-500">{idx + 1}</td>
                  <td className="px-3 py-2 text-[0.8125rem] font-medium text-gray-700">
                    <ItemLedgerLink itemMasterId={item.item_master_id} fromDate={record.transfer_date} className="text-gray-700 hover:text-blue-700 hover:underline">
                      {item.item_name || '—'}
                    </ItemLedgerLink>
                  </td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-600">{item.material_type_name || '—'}</td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-600">{item.size_label || '—'}</td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-700 text-right font-mono">{Number(item.quantity_transferred ?? 0).toFixed(3)}</td>
                  <td className="px-3 py-2 text-[0.8125rem] text-gray-600">{item.unit || '—'}</td>
                  <td className="px-3 py-2">
                    {item.purchase_line_id ? (
                      <PurchaseLineLink
                        lineId={item.purchase_line_id}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 hover:underline"
                      />
                    ) : <span className="text-xs text-gray-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Link href="/jobwork-transfer-cancellations"
        className="inline-flex items-center gap-1 px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50">
        <ArrowLeft className="h-4 w-4" /> Back to Transfer Deletions
      </Link>
    </div>
  )
}
