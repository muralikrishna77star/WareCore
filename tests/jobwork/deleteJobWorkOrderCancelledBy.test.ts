// Migration 184: delete_job_work_order() records who deleted the order in
// job_work_cancellations.cancelled_by_id, and the old two-argument call still
// works. Runs against the real migrations on a throwaway Postgres; no
// production data.
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import pg from 'pg'
import { startTestDb } from '../../scripts/test/testDb.mjs'

let db: Awaited<ReturnType<typeof startTestDb>>
let client: pg.Client

beforeAll(async () => {
  db = await startTestDb({})
  client = new pg.Client({ connectionString: db.connectionString })
  await client.connect()
}, 300_000)

afterAll(async () => {
  await client?.end()
  await db?.stop()
}, 60_000)

let seq = 0
async function makeOrder() {
  seq += 1
  const code = `CB${seq}${Date.now().toString(36).slice(-4)}`.toUpperCase().slice(0, 10)
  const { rows: [company] } = await client.query(`INSERT INTO companies (name, code) VALUES ($1, $1) RETURNING id`, [code])
  const { rows: [warehouse] } = await client.query(`INSERT INTO warehouses (company_id, name) VALUES ($1, 'WH') RETURNING id`, [company.id])
  const { rows: [vendor] } = await client.query(`INSERT INTO suppliers (name) VALUES ($1) RETURNING id`, [`${code}-V`])
  const { rows: [o] } = await client.query(
    `INSERT INTO job_work_orders (reference_number, vendor_id, company_id, warehouse_id, dispatch_date, status)
     VALUES ($1, $2, $3, $4, '2025-02-13', 'dispatched') RETURNING id`,
    [`JW-${code}`, vendor.id, company.id, warehouse.id]
  )
  return o.id as string
}

async function archived(orderId: string) {
  const { rows } = await client.query(
    `SELECT cancelled_by_id, cancelled_notes FROM job_work_cancellations WHERE original_order_id = $1`,
    [orderId]
  )
  return rows
}

describe('delete_job_work_order records Cancelled By (migration 184)', () => {
  it('stores the user passed as the third argument', async () => {
    const id = await makeOrder()
    const user = randomUUID()
    const { rows: [r] } = await client.query(
      `SELECT delete_job_work_order($1::uuid, $2::text, $3::uuid) AS res`,
      [id, 'wrong vendor', user]
    )
    expect(r.res).toEqual({ success: true })
    expect(await archived(id)).toEqual([{ cancelled_by_id: user, cancelled_notes: 'wrong vendor' }])
  })

  it('still accepts the old two-argument call and leaves Cancelled By blank', async () => {
    const id = await makeOrder()
    const { rows: [r] } = await client.query(`SELECT delete_job_work_order($1::uuid, NULL) AS res`, [id])
    expect(r.res).toEqual({ success: true })
    expect(await archived(id)).toEqual([{ cancelled_by_id: null, cancelled_notes: null }])
  })

  it('leaves exactly one version of the function', async () => {
    const { rows } = await client.query(`SELECT oid::regprocedure::text AS sig FROM pg_proc WHERE proname = 'delete_job_work_order'`)
    expect(rows.map((x) => x.sig)).toEqual(['delete_job_work_order(uuid,text,uuid)'])
  })
})
