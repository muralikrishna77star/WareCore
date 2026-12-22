'use client'

import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { useTableSort } from '@/lib/useTableSort'
import { SortableTh } from '@/components/table/SortableTh'
import { AuditCells } from '@/components/AuditCells'
import { auditSortValues, type AuditDisplay } from '@/lib/audit'
import { VendorLink } from '@/components/ReportLinks'

export type JobWorkCancellationRow = {
  id: string
  reference_number: string | null
  dispatch_date: string
  company_name: string | null
  warehouse_name: string | null
  vendor_name: string | null
  vendor_id?: string | null
  status: string | null
  cancelled_at: string | null
  cancelled_by_name?: string | null
  audit?: AuditDisplay
}

export function JobWorkCancellationsRows({ records: allRecords }: { records: JobWorkCancellationRow[] }) {
  const { sortedRows, sortKey, sortDir, toggleSort } = useTableSort(allRecords, {
    reference: (r) => r.reference_number ?? '',
    date: (r) => r.dispatch_date,
    vendor: (r) => r.vendor_name ?? '',
    company: (r) => r.company_name ?? '',
    warehouse: (r) => r.warehouse_name ?? '',
    status: (r) => r.status ?? '',
    cancelled: (r) => r.cancelled_at ?? '',
    cancelled_by: (r) => r.cancelled_by_name ?? '',
    created_on: (r) => auditSortValues.created_on(r.audit),
    created_by: (r) => auditSortValues.created_by(r.audit),
    modified_on: (r) => auditSortValues.modified_on(r.audit),
    modified_by: (r) => auditSortValues.modified_by(r.audit),
  })

  return (
    <>
      <thead className="sticky top-0 z-10">
        <tr className="bg-gray-50 text-left border-b">
          <SortableTh label="Reference No." sortKey="reference" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Dispatch Date" sortKey="date" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Vendor" sortKey="vendor" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Company" sortKey="company" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Warehouse" sortKey="warehouse" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Status at Cancellation" sortKey="status" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Cancelled" sortKey="cancelled" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Cancelled By" sortKey="cancelled_by" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Created" sortKey="created_on" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Created By" sortKey="created_by" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Modified" sortKey="modified_on" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <SortableTh label="Modified By" sortKey="modified_by" activeKey={sortKey} dir={sortDir} onSort={toggleSort} />
          <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase"></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {sortedRows.map((r) => (
          <tr key={r.id} className="hover:bg-gray-50">
            <td className="px-6 py-3 font-mono text-xs text-gray-500 line-through whitespace-nowrap">{r.reference_number || '—'}</td>
            <td className="px-6 py-3 text-gray-600 whitespace-nowrap">{formatDate(r.dispatch_date)}</td>
            <td className="px-6 py-3 text-gray-700">
              <VendorLink vendorId={r.vendor_id} fromDate={r.dispatch_date} className="text-gray-700 hover:text-blue-700 hover:underline">
                {r.vendor_name || '—'}
              </VendorLink>
            </td>
            <td className="px-6 py-3 text-gray-700">{r.company_name || '—'}</td>
            <td className="px-6 py-3 text-gray-600">{r.warehouse_name || '—'}</td>
            <td className="px-6 py-3">
              <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize bg-gray-100 text-gray-700">
                {r.status?.replace('_', ' ') || '—'}
              </span>
            </td>
            <td className="px-6 py-3 text-gray-500 text-xs whitespace-nowrap">{r.cancelled_at ? formatDate(r.cancelled_at) : '—'}</td>
            <td className="px-6 py-3 text-gray-600 text-xs whitespace-nowrap">{r.cancelled_by_name || '—'}</td>
            <AuditCells audit={r.audit} />
            <td className="px-6 py-3">
              <Link href={`/jobwork-cancellations/${r.id}`}
                className="text-blue-600 hover:text-blue-800 text-xs font-medium whitespace-nowrap">
                View
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </>
  )
}
