import { auditTexts, type AuditDisplay } from '@/lib/audit'

/**
 * The four Created / Created By / Modified / Modified By cells of a listing
 * row. Pass the cell padding the table already uses.
 */
export function AuditCells({ audit, className = 'px-6 py-3' }: { audit: AuditDisplay | null | undefined; className?: string }) {
  const [createdAt, createdBy, modifiedAt, modifiedBy] = auditTexts(audit)
  const cell = `${className} text-xs text-gray-600 whitespace-nowrap`
  return (
    <>
      <td className={cell}>{createdAt}</td>
      <td className={cell}>{createdBy}</td>
      <td className={cell}>{modifiedAt}</td>
      <td className={cell}>{modifiedBy}</td>
    </>
  )
}

/** Created / Modified audit block for a full view page: four labelled values. */
export function AuditFields({
  audit,
  labelClassName = 'text-xs text-gray-500 uppercase tracking-wide',
  valueClassName = 'text-sm font-medium text-gray-900 mt-1',
}: {
  audit: AuditDisplay | null | undefined
  labelClassName?: string
  valueClassName?: string
}) {
  const [createdAt, createdBy, modifiedAt, modifiedBy] = auditTexts(audit)
  const items: [string, string][] = [
    ['Created', createdAt],
    ['Created By', createdBy],
    ['Modified', modifiedAt],
    ['Modified By', modifiedBy],
  ]
  return (
    <>
      {items.map(([label, value]) => (
        <div key={label}>
          <p className={labelClassName}>{label}</p>
          <p className={valueClassName}>{value}</p>
        </div>
      ))}
    </>
  )
}
