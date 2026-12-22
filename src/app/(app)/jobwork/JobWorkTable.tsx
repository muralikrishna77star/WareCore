'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TriangleAlert } from 'lucide-react'
import { formatDate, getJobWorkOrderStatusLabel, getJobWorkCompletionLabel, isJobWorkTransferReversed } from '@/lib/utils'
import { ReferenceLink } from '@/components/ReferenceLink'
import { VendorLink } from '@/components/ReportLinks'
import { ExportExcelButton } from '@/components/ExportExcelButton'
import { ItemComboBox, type ComboOption } from '@/components/ItemComboBox'
import { MonthYearFilter } from '@/components/MonthYearFilter'
import { useTableSort } from '@/lib/useTableSort'
import { SortableTh } from '@/components/table/SortableTh'
import DateInput from '@/components/DateInput'
import { AuditCells } from '@/components/AuditCells'
import { auditTexts, auditSortValues, auditExportColumns, type AuditDisplay } from '@/lib/audit'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  dispatched: 'bg-blue-100 text-blue-800',
  partial_return: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export type JobWorkOrderItem = {
  quantity_sent: number
  quantity_received: number | null
  quantity_transferred_out: number | null
  size_label: string | null
}

export type JobWorkOrderRow = {
  id: string
  reference_number: string | null
  dispatch_date: string
  expected_return_date: string | null
  actual_return_date: string | null
  status: string
  completion_via?: string | null
  notes: string | null
  vendor_id?: string | null
  companies: { name: string; code: string } | null
  suppliers: { name: string } | null
  job_work_items: JobWorkOrderItem[]
  audit?: AuditDisplay
}

type Column = {
  key: string
  label: string
  align?: 'left' | 'right'
  filterValue: (o: JobWorkOrderRow) => string
  sortValue: (o: JobWorkOrderRow) => string | number | null
}

const columns: Column[] = [
  { key: 'dispatch_date', label: 'Dispatch Date', filterValue: (o) => formatDate(o.dispatch_date), sortValue: (o) => o.dispatch_date },
  { key: 'reference', label: 'Reference', filterValue: (o) => o.reference_number || '', sortValue: (o) => o.reference_number || '' },
  { key: 'company', label: 'Company', filterValue: (o) => o.companies?.code || '', sortValue: (o) => o.companies?.code || '' },
  { key: 'vendor', label: 'Vendor', filterValue: (o) => o.suppliers?.name || '', sortValue: (o) => o.suppliers?.name || '' },
  {
    key: 'items',
    label: 'Items',
    filterValue: (o) => {
      const items = o.job_work_items ?? []
      return `${items.length} items`
    },
    sortValue: (o) => (o.job_work_items ?? []).length,
  },
  {
    key: 'expected_return',
    label: 'Expected Return',
    filterValue: (o) => (o.expected_return_date ? formatDate(o.expected_return_date) : ''),
    sortValue: (o) => o.expected_return_date,
  },
  { key: 'status', label: 'Status', filterValue: (o) => `${getJobWorkOrderStatusLabel(o.status, o.completion_via)} ${getJobWorkCompletionLabel(o.completion_via)}`, sortValue: (o) => o.status },
  { key: 'notes', label: 'Notes', filterValue: (o) => o.notes || '', sortValue: (o) => o.notes || '' },
  { key: 'created_on', label: 'Created', filterValue: (o) => auditTexts(o.audit)[0], sortValue: (o) => auditSortValues.created_on(o.audit) },
  { key: 'created_by', label: 'Created By', filterValue: (o) => auditTexts(o.audit)[1], sortValue: (o) => auditSortValues.created_by(o.audit) },
  { key: 'modified_on', label: 'Modified', filterValue: (o) => auditTexts(o.audit)[2], sortValue: (o) => auditSortValues.modified_on(o.audit) },
  { key: 'modified_by', label: 'Modified By', filterValue: (o) => auditTexts(o.audit)[3], sortValue: (o) => auditSortValues.modified_by(o.audit) },
]

type PartyOption = { id: string; name: string }
type ItemOption = { id: string; item_code: string; item_name: string }

export default function JobWorkTable({
  orders,
  fromDate,
  toDate,
  month = '',
  year = '',
  yearOptions = [],
  basePath,
  vendors,
  vendorValue,
  itemOptions,
  itemValue,
  emptyMessage,
}: {
  orders: JobWorkOrderRow[]
  fromDate?: string
  toDate?: string
  month?: string
  year?: string
  yearOptions?: number[]
  basePath: string
  vendors: PartyOption[]
  vendorValue: string
  itemOptions: ItemOption[]
  itemValue: string
  emptyMessage?: string
}) {
  const router = useRouter()
  const [filters, setFilters] = useState<Record<string, string>>({})

  // Vendor / Item / Date range are server-driven (they decide which orders get
  // fetched at all), so they're staged locally and only applied on demand —
  // unlike the other columns' filters, which narrow the already-loaded rows instantly.
  const [pendingVendor, setPendingVendor] = useState(vendorValue)
  const [pendingItem, setPendingItem] = useState(itemValue)
  const [pendingFrom, setPendingFrom] = useState(fromDate ?? '')
  const [pendingTo, setPendingTo] = useState(toDate ?? '')
  const [pendingMonth, setPendingMonth] = useState(month)
  const [pendingYear, setPendingYear] = useState(year)

  const dirty =
    pendingVendor !== vendorValue ||
    pendingItem !== itemValue ||
    pendingFrom !== (fromDate ?? '') ||
    pendingTo !== (toDate ?? '') ||
    pendingMonth !== month ||
    pendingYear !== year

  const applyServerFilters = () => {
    const qs = new URLSearchParams()
    // Month/Year wins over from/to server-side (see resolveListingRange), so
    // don't also send the derived dates — they'd just be dead weight in the URL.
    if (pendingMonth || pendingYear) {
      if (pendingMonth) qs.set('month', pendingMonth)
      if (pendingYear) qs.set('year', pendingYear)
    } else {
      if (pendingFrom) qs.set('from', pendingFrom)
      if (pendingTo) qs.set('to', pendingTo)
    }
    if (pendingVendor) qs.set('vendor', pendingVendor)
    if (pendingItem) qs.set('item', pendingItem)
    router.push(`${basePath}?${qs.toString()}`)
  }

  const clearAll = () => {
    setPendingVendor('')
    setPendingItem('')
    setPendingMonth('')
    setPendingYear('')
    router.push(basePath)
  }

  const vendorCombo: ComboOption[] = useMemo(
    () => vendors.map((v) => ({ id: v.id, label: v.name, search: v.name.toLowerCase() })),
    [vendors]
  )
  const itemCombo: ComboOption[] = useMemo(
    () =>
      itemOptions.map((i) => ({
        id: i.id,
        label: `${i.item_code} — ${i.item_name}`,
        search: `${i.item_code} ${i.item_name}`.toLowerCase(),
      })),
    [itemOptions]
  )
  const selectedVendor = vendors.find((v) => v.id === vendorValue)
  const selectedItem = itemOptions.find((i) => i.id === itemValue)

  const hasAppliedFilters = !!(vendorValue || itemValue || month || year)

  const filtered = useMemo(() => {
    const active = Object.entries(filters).filter(([, v]) => v.trim() !== '')
    if (active.length === 0) return orders
    return orders.filter((o) =>
      active.every(([key, value]) => {
        const col = columns.find((c) => c.key === key)
        if (!col) return true
        return col.filterValue(o).toLowerCase().includes(value.trim().toLowerCase())
      })
    )
  }, [orders, filters])

  const sortAccessors = useMemo(() => Object.fromEntries(columns.map((c) => [c.key, c.sortValue])), [])
  const { sortedRows, sortKey, sortDir, toggleSort } = useTableSort(filtered, sortAccessors)

  const exportRows = sortedRows.map((o) => {
    const items = o.job_work_items ?? []
    return {
      'Transaction Date': formatDate(o.dispatch_date),
      'Reference': o.reference_number || '',
      'Company': o.companies?.code || '',
      'Vendor': o.suppliers?.name || '',
      'Items': items.length,
      'Expected Return': o.expected_return_date ? formatDate(o.expected_return_date) : '',
      'Rate': '',
      'Status': getJobWorkOrderStatusLabel(o.status, o.completion_via),
      'Completed Via': getJobWorkCompletionLabel(o.completion_via),
      'Notes': o.notes || '',
      ...auditExportColumns(o.audit),
    }
  })

  return (
    <>
      {filtered.length > 0 && (
        <div className="flex justify-end px-6 py-2 bg-white border-b">
          <ExportExcelButton
            rows={exportRows}
            filename={`job-work-orders_${fromDate ?? ''}_to_${toDate ?? ''}`}
            sheetName="Job Work"
          />
        </div>
      )}
    <table className="w-full text-sm">
      <thead className="sticky top-0 z-10 bg-gray-50">
        <tr className="text-left border-b">
          {columns.map((col) => (
            <SortableTh key={col.key} label={col.label} sortKey={col.key} activeKey={sortKey} dir={sortDir} onSort={toggleSort} align={col.align} className="!px-6 !py-3" />
          ))}
          <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
        </tr>
        <tr className="border-b bg-white">
          <th className="px-6 py-2 align-top">
            <div className="flex flex-col gap-1">
              <DateInput
                value={pendingFrom}
                onChange={(e) => setPendingFrom(e.target.value)}
                aria-label="Transaction date from"
                className="w-full rounded border border-gray-200 px-1.5 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
              />
              <DateInput
                value={pendingTo}
                onChange={(e) => setPendingTo(e.target.value)}
                aria-label="Transaction date to"
                className="w-full rounded border border-gray-200 px-1.5 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
              />
              <div className="flex gap-1">
                <MonthYearFilter
                  month={pendingMonth}
                  year={pendingYear}
                  yearOptions={yearOptions}
                  compact
                  onPick={({ month: m, year: y }) => {
                    setPendingMonth(m)
                    setPendingYear(y)
                    if (m || y) { setPendingFrom(''); setPendingTo('') }
                  }}
                />
              </div>
            </div>
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.reference ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, reference: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.company ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, company: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <ItemComboBox
              name="vendor"
              defaultValue={vendorValue}
              defaultLabel={selectedVendor?.name || ''}
              placeholder="Search vendor…"
              options={vendorCombo}
              onSelect={(opt) => setPendingVendor(opt?.id ?? '')}
            />
          </th>
          <th className="px-6 py-2 align-top">
            <ItemComboBox
              name="item"
              defaultValue={itemValue}
              defaultLabel={selectedItem ? `${selectedItem.item_code} — ${selectedItem.item_name}` : ''}
              placeholder="Search item…"
              options={itemCombo}
              onSelect={(opt) => setPendingItem(opt?.id ?? '')}
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.expected_return ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, expected_return: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.status ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.notes ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.created_on ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, created_on: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.created_by ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, created_by: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.modified_on ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, modified_on: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <input
              type="text"
              value={filters.modified_by ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, modified_by: e.target.value }))}
              placeholder="Search..."
              className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
            />
          </th>
          <th className="px-6 py-2 align-top">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyServerFilters}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  dirty ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
                title="Apply Vendor / Item / Date filters"
              >
                Apply
              </button>
              {hasAppliedFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {sortedRows.length === 0 && (
          <tr>
            <td colSpan={columns.length + 1} className="px-6 py-12 text-center text-gray-500">
              {orders.length === 0 ? (emptyMessage || 'No job work orders in the selected range.') : 'No job work orders match your search.'}
            </td>
          </tr>
        )}
        {sortedRows.map((o) => {
          const items = o.job_work_items ?? []
          const totalQty = items.reduce((s, i) => s + Number(i.quantity_sent), 0)
          const totalReturned = items.reduce((s, i) => s + Number(i.quantity_received || 0), 0)
          const totalTransferred = items.reduce((s, i) => s + Number(i.quantity_transferred_out || 0), 0)
          const isOverdue = o.expected_return_date && !o.actual_return_date && new Date(o.expected_return_date) < new Date()

          return (
            <tr key={o.id} className="hover:bg-gray-50">
              <td className="px-6 py-3 text-gray-700 whitespace-nowrap">{formatDate(o.dispatch_date)}</td>
              <td className="px-6 py-3 font-mono text-xs whitespace-nowrap">
                {o.reference_number ? (
                  <ReferenceLink type="job_work" id={o.id} className="text-blue-600 hover:underline font-mono text-xs">
                    {o.reference_number}
                  </ReferenceLink>
                ) : '—'}
              </td>
              <td className="px-6 py-3">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                  {o.companies?.code}
                </span>
              </td>
              <td className="px-6 py-3 font-medium text-gray-900">
                <VendorLink vendorId={o.vendor_id} fromDate={o.dispatch_date} className="text-gray-900 hover:text-blue-700 hover:underline">
                  {o.suppliers?.name || '—'}
                </VendorLink>
              </td>
              <td className="px-6 py-3">
                <p className="text-gray-700">{items.length} item{items.length !== 1 ? 's' : ''}</p>
                <p className="text-xs text-gray-500">
                  {totalQty.toFixed(3)} dispatched · {totalReturned.toFixed(3)} returned
                  {totalTransferred > 0 && ` · ${totalTransferred.toFixed(3)} transferred`}
                </p>
              </td>
              <td className={`px-6 py-3 whitespace-nowrap ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
                {o.expected_return_date ? formatDate(o.expected_return_date) : '—'}
                {isOverdue && (
                  <span className="ml-1 inline-flex items-center gap-1 text-xs">
                    <TriangleAlert className="inline h-3.5 w-3.5" /> Overdue
                  </span>
                )}
              </td>
              <td className="px-6 py-3">
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${isJobWorkTransferReversed(o.status, o.completion_via) ? 'bg-gray-100 text-gray-600' : statusColors[o.status] || 'bg-gray-100 text-gray-700'}`}>
                  {getJobWorkOrderStatusLabel(o.status, o.completion_via)}
                </span>
                {o.status === 'completed' && o.completion_via && (
                  <div className="mt-0.5 text-[11px] text-gray-500 whitespace-nowrap">{getJobWorkCompletionLabel(o.completion_via)}</div>
                )}
              </td>
              <td className="px-6 py-3 text-gray-600 max-w-xs truncate" title={o.notes || ''}>{o.notes || '—'}</td>
              <AuditCells audit={o.audit} />
              <td className="px-6 py-3 space-x-3 whitespace-nowrap">
                <ReferenceLink type="job_work" id={o.id}>
                  View
                </ReferenceLink>
                {o.status !== 'cancelled' && (
                  <Link href={`/jobwork/${o.id}/edit?mode=returns`} className="text-emerald-600 hover:text-emerald-800 text-xs font-medium">
                    Returns
                  </Link>
                )}
                {o.status !== 'cancelled' && (
                  <Link href={`/jobwork/${o.id}/edit`} className="text-amber-600 hover:text-amber-800 text-xs font-medium">
                    Edit
                  </Link>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
    </>
  )
}
