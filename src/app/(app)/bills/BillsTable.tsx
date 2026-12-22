'use client'

import { useMemo, useState } from 'react'
import { formatDate } from '@/lib/utils'
import BillRow, { type PurchaseBillListItem } from './BillRow'
import { ExportExcelButton } from '@/components/ExportExcelButton'
import { useTableSort } from '@/lib/useTableSort'
import { SortableTh } from '@/components/table/SortableTh'
import { auditTexts, auditSortValues, auditExportColumns } from '@/lib/audit'

type Column = {
  key: string
  label: string
  align?: 'right'
  filterValue: (bill: PurchaseBillListItem) => string
  sortValue: (bill: PurchaseBillListItem) => string | number | null
}

const columns: Column[] = [
  { key: 'bill_number', label: 'Bill No.', filterValue: (b) => b.bill_number || '', sortValue: (b) => b.bill_number || '' },
  { key: 'date', label: 'Date', filterValue: (b) => formatDate(b.bill_date), sortValue: (b) => b.bill_date },
  { key: 'supplier', label: 'Supplier', filterValue: (b) => b.suppliers?.name || '', sortValue: (b) => b.suppliers?.name || '' },
  { key: 'company', label: 'Company', filterValue: (b) => b.companies?.name || '', sortValue: (b) => b.companies?.name || '' },
  { key: 'warehouse', label: 'Warehouse', filterValue: (b) => b.warehouses?.name || '', sortValue: (b) => b.warehouses?.name || '' },
  { key: 'quantity', label: 'Quantity', align: 'right', filterValue: (b) => String(Number(b.total_quantity || 0)), sortValue: (b) => Number(b.total_quantity || 0) },
  { key: 'amount', label: 'Amount', align: 'right', filterValue: (b) => String(Number(b.total_amount || 0)), sortValue: (b) => Number(b.total_amount || 0) },
  { key: 'status', label: 'Status', filterValue: (b) => (b.status === 'cancelled' ? 'Cancelled' : b.status === 'draft' ? 'Draft' : 'Active'), sortValue: (b) => b.status || '' },
  { key: 'notes', label: 'Notes', filterValue: (b) => b.notes || '', sortValue: (b) => b.notes || '' },
  { key: 'created_on', label: 'Created', filterValue: (b) => auditTexts(b.audit)[0], sortValue: (b) => auditSortValues.created_on(b.audit) },
  { key: 'created_by', label: 'Created By', filterValue: (b) => auditTexts(b.audit)[1], sortValue: (b) => auditSortValues.created_by(b.audit) },
  { key: 'modified_on', label: 'Modified', filterValue: (b) => auditTexts(b.audit)[2], sortValue: (b) => auditSortValues.modified_on(b.audit) },
  { key: 'modified_by', label: 'Modified By', filterValue: (b) => auditTexts(b.audit)[3], sortValue: (b) => auditSortValues.modified_by(b.audit) },
]

export default function BillsTable({
  bills,
  highlight,
  fromDate,
  toDate,
}: {
  bills: PurchaseBillListItem[]
  highlight?: string
  fromDate?: string
  toDate?: string
}) {
  const [filters, setFilters] = useState<Record<string, string>>({})

  const filtered = useMemo(() => {
    const active = Object.entries(filters).filter(([, v]) => v.trim() !== '')
    if (active.length === 0) return bills
    return bills.filter((b) =>
      active.every(([key, value]) => {
        const col = columns.find((c) => c.key === key)
        if (!col) return true
        return col.filterValue(b).toLowerCase().includes(value.trim().toLowerCase())
      })
    )
  }, [bills, filters])

  const sortAccessors = useMemo(
    () => Object.fromEntries(columns.map((c) => [c.key, c.sortValue])),
    []
  )
  const { sortedRows, sortKey, sortDir, toggleSort } = useTableSort(filtered, sortAccessors)

  const exportRows = sortedRows.map((b) => {
    const qty = Number(b.total_quantity || 0)
    const amount = Number(b.total_amount || 0)
    return {
      'Bill No.': b.bill_number || '',
      'Transaction Date': formatDate(b.bill_date),
      'Supplier': b.suppliers?.name || '',
      'Company': b.companies?.name || '',
      'Warehouse': b.warehouses?.name || '',
      'Quantity': qty,
      'Rate': qty > 0 ? amount / qty : '',
      'Amount': amount,
      'Status': b.status === 'cancelled' ? 'Cancelled' : b.status === 'draft' ? 'Draft' : 'Active',
      'Notes': b.notes || '',
      ...auditExportColumns(b.audit),
    }
  })

  return (
    <>
      {filtered.length > 0 && (
        <div className="flex justify-end px-6 py-2 bg-white border-b">
          <ExportExcelButton
            rows={exportRows}
            filename={`purchase-bills_${fromDate ?? ''}_to_${toDate ?? ''}`}
            sheetName="Purchase Bills"
          />
        </div>
      )}
    <table className="w-full text-[0.9375rem]">
      <thead className="sticky top-0 z-10 bg-gray-50">
        <tr className="text-left border-b">
          {columns.map((col) => (
            <SortableTh
              key={col.key}
              label={col.label}
              sortKey={col.key}
              activeKey={sortKey}
              dir={sortDir}
              onSort={toggleSort}
              align={col.align}
              className="!px-6 !py-3 !text-[0.6875rem]"
            />
          ))}
          <th className="px-6 py-3 text-[0.6875rem] font-medium text-gray-500 uppercase">Actions</th>
        </tr>
        <tr className="border-b bg-white">
          {columns.map((col) => (
            <th key={col.key} className="px-6 py-2">
              <input
                type="text"
                value={filters[col.key] ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, [col.key]: e.target.value }))}
                placeholder="Search..."
                className="w-full rounded border border-gray-200 px-2 py-1 text-xs font-normal normal-case text-gray-700 focus:border-blue-400 focus:outline-none"
              />
            </th>
          ))}
          <th className="px-6 py-2" />
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {sortedRows.length === 0 && (
          <tr>
            <td colSpan={columns.length + 1} className="px-6 py-12 text-center text-gray-500">
              No purchase bills match your search.
            </td>
          </tr>
        )}
        {sortedRows.map((bill) => (
          <BillRow key={bill.id} bill={bill} highlight={highlight} />
        ))}
      </tbody>
    </table>
    </>
  )
}
