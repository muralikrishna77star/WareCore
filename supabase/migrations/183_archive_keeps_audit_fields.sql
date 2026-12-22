-- ============================================================
-- Migration 183: keep who created / last edited a record in its archive
-- ============================================================
-- Purging a cancelled purchase bill or sale, and deleting a job work order,
-- copies the record into purchase_cancellations / dispatch_cancellations /
-- job_work_cancellations and then deletes the original. The copy left out
-- created_at / created_by / updated_at / updated_by, so the cancellation
-- screens could not show Created, Created By, Modified and Modified By.
--
-- This adds four original_* columns to each archive table and makes the
-- three archive functions fill them. The functions below are the live
-- definitions (pg_get_functiondef, 2026-12-22) with only those columns
-- added — nothing else in them changes.
--
-- Records archived before this migration stay blank: the originals are
-- gone and nothing else kept these fields (checked: no stock_ledger_deletions
-- rows exist for any archived record).
--
-- job_work_transfer_cancellations is not touched: since migration 157
-- transfers are reversed, never deleted, so nothing writes to it any more.
-- ============================================================

ALTER TABLE purchase_cancellations
  ADD COLUMN IF NOT EXISTS original_created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_created_by UUID,
  ADD COLUMN IF NOT EXISTS original_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_updated_by UUID;

ALTER TABLE dispatch_cancellations
  ADD COLUMN IF NOT EXISTS original_created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_created_by UUID,
  ADD COLUMN IF NOT EXISTS original_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_updated_by UUID;

ALTER TABLE job_work_cancellations
  ADD COLUMN IF NOT EXISTS original_created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_created_by UUID,
  ADD COLUMN IF NOT EXISTS original_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS original_updated_by UUID;

-- ── Purchase bill purge ─────────────────────────────────────
CREATE OR REPLACE FUNCTION public.purge_cancelled_bill(p_bill_id uuid, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_bill             purchase_bills%ROWTYPE;
  v_cancellation_id  uuid;
BEGIN
  SELECT * INTO v_bill FROM purchase_bills WHERE id = p_bill_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Bill not found');
  END IF;
  IF v_bill.status != 'cancelled' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only cancelled bills can be purged');
  END IF;

  -- Archive the bill (denormalise names so the record is self-contained)
  INSERT INTO purchase_cancellations (
    original_bill_id, bill_number, bill_date,
    company_id,   company_name,
    warehouse_id, warehouse_name,
    supplier_id,  supplier_name,
    total_quantity, total_amount, notes,
    cancelled_at, cancelled_notes,
    purged_by_id,
    original_created_at, original_created_by,
    original_updated_at, original_updated_by
  )
  SELECT
    v_bill.id, v_bill.bill_number, v_bill.bill_date,
    v_bill.company_id,   c.name,
    v_bill.warehouse_id, w.name,
    v_bill.supplier_id,  s.name,
    v_bill.total_quantity, v_bill.total_amount, v_bill.notes,
    v_bill.cancelled_at, v_bill.cancelled_notes,
    p_user_id,
    v_bill.created_at, v_bill.created_by,
    v_bill.updated_at, v_bill.updated_by
  FROM (SELECT 1) AS _dummy
  LEFT JOIN companies  c ON c.id = v_bill.company_id
  LEFT JOIN warehouses w ON w.id = v_bill.warehouse_id
  LEFT JOIN suppliers  s ON s.id = v_bill.supplier_id
  RETURNING id INTO v_cancellation_id;

  -- Archive the line items
  INSERT INTO purchase_cancellation_items (
    cancellation_id, original_item_id, purchase_line_id,
    item_master_id, item_name,
    material_type_id, material_type_name,
    material_size_id, size_label,
    quantity, rate, amount, notes,
    tax_rate_id, taxable_value,
    cgst_rate, cgst_amount,
    sgst_rate, sgst_amount,
    tds_rate,  tds_amount,  total_with_tax
  )
  SELECT
    v_cancellation_id, pbi.id, pbi.purchase_line_id,
    pbi.item_master_id, pbi.item_name,
    pbi.material_type_id, mt.description,
    pbi.material_size_id, pbi.size_label,
    pbi.quantity, pbi.rate, pbi.amount, pbi.notes,
    pbi.tax_rate_id, pbi.taxable_value,
    pbi.cgst_rate, pbi.cgst_amount,
    pbi.sgst_rate, pbi.sgst_amount,
    pbi.tds_rate,  pbi.tds_amount,  pbi.total_with_tax
  FROM purchase_bill_items pbi
  LEFT JOIN material_types mt ON mt.id = pbi.material_type_id
  WHERE pbi.bill_id = p_bill_id;

  -- Remove this bill's stock ledger entries (PURCHASE_IN and any
  -- PURCHASE_CANCEL reversals). The bill is archived above, so there is
  -- nothing left to reconcile the ledger rows against — deleting them
  -- avoids leaving a permanently orphaned pair in the Item Ledger.
  DELETE FROM stock_ledger
  WHERE reference_type = 'purchase_bill' AND reference_id = p_bill_id;

  -- Remove the original (cascade deletes purchase_bill_items)
  DELETE FROM purchase_bills WHERE id = p_bill_id;

  RETURN jsonb_build_object('success', true, 'cancellation_id', v_cancellation_id);
END;
$function$;

-- ── Sale purge ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.purge_cancelled_dispatch(p_order_id uuid, p_user_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_order            dispatch_orders%ROWTYPE;
  v_cancellation_id  uuid;
BEGIN
  SELECT * INTO v_order FROM dispatch_orders WHERE id = p_order_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Dispatch order not found');
  END IF;
  IF v_order.status != 'cancelled' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Only cancelled orders can be purged');
  END IF;

  INSERT INTO dispatch_cancellations (
    original_order_id, invoice_number, dispatch_date,
    company_id, company_name,
    warehouse_id, warehouse_name,
    customer_id, customer_name,
    vehicle_number, driver_name, sale_ref_id,
    total_quantity, total_amount, notes,
    cancelled_at, cancelled_notes,
    purged_by_id,
    original_created_at, original_created_by,
    original_updated_at, original_updated_by
  )
  SELECT
    v_order.id, v_order.invoice_number, v_order.dispatch_date,
    v_order.company_id, c.name,
    v_order.warehouse_id, w.name,
    v_order.customer_id, cu.name,
    v_order.vehicle_number, v_order.driver_name, v_order.sale_ref_id,
    v_order.total_quantity, v_order.total_amount, v_order.notes,
    v_order.cancelled_at, v_order.cancelled_notes,
    p_user_id,
    v_order.created_at, v_order.created_by,
    v_order.updated_at, v_order.updated_by
  FROM (SELECT 1) AS _dummy
  LEFT JOIN companies  c ON c.id = v_order.company_id
  LEFT JOIN warehouses w ON w.id = v_order.warehouse_id
  LEFT JOIN customers  cu ON cu.id = v_order.customer_id
  RETURNING id INTO v_cancellation_id;

  INSERT INTO dispatch_cancellation_items (
    cancellation_id, original_item_id, sale_line_id, purchase_line_id,
    item_master_id, item_name,
    material_type_id, material_type_name,
    material_size_id, size_label,
    quantity, rate, amount, notes,
    tax_rate_id, taxable_value,
    cgst_rate, cgst_amount,
    sgst_rate, sgst_amount,
    tcs_rate, tcs_amount, total_with_tax
  )
  SELECT
    v_cancellation_id, di.id, di.sale_line_id, di.purchase_line_id,
    di.item_master_id, di.item_name,
    di.material_type_id, mt.description,
    di.material_size_id, di.size_label,
    di.quantity, di.rate, di.amount, di.notes,
    di.tax_rate_id, di.taxable_value,
    di.cgst_rate, di.cgst_amount,
    di.sgst_rate, di.sgst_amount,
    di.tcs_rate, di.tcs_amount, di.total_with_tax
  FROM dispatch_items di
  LEFT JOIN material_types mt ON mt.id = di.material_type_id
  WHERE di.dispatch_order_id = p_order_id;

  -- Remove this order's stock ledger entries (SALE_OUT and any
  -- SALE_CANCEL reversals). The order is archived above, so there is
  -- nothing left to reconcile the ledger rows against.
  DELETE FROM stock_ledger
  WHERE reference_type = 'dispatch' AND reference_id = p_order_id;

  DELETE FROM dispatch_orders WHERE id = p_order_id;

  RETURN jsonb_build_object('success', true, 'cancellation_id', v_cancellation_id);
END;
$function$;

-- ── Job work order delete ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.delete_job_work_order(p_order_id uuid, p_notes text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  v_order           job_work_orders%ROWTYPE;
  v_cancellation_id UUID;
  v_msg             TEXT;
BEGIN
  SELECT * INTO v_order FROM job_work_orders WHERE id = p_order_id FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Job work order not found');
  END IF;

  -- Pre-flight: refuse to delete an order whose output has already been
  -- sent onward to another vendor for further processing — the new FK
  -- (source_job_work_output_item_id, no ON DELETE clause) would otherwise
  -- abort this transaction with a raw foreign_key_violation once the
  -- cascade below tries to remove its job_work_output_items rows.
  IF EXISTS (
    SELECT 1 FROM job_work_output_items oi
    JOIN job_work_items downstream ON downstream.source_job_work_output_item_id = oi.id
    WHERE oi.job_work_order_id = p_order_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'error',
      'Cannot delete this order — some of its output has already been sent to another vendor for further processing. Delete that downstream job work order first.');
  END IF;

  -- Pre-flight (migrations 156, 157): a transfer still pointing at this
  -- order (job_work_transfers.from_/to_job_work_order_id, no ON DELETE
  -- clause) would otherwise abort the delete below with a raw
  -- foreign_key_violation. Explain it in business terms instead. Transfers
  -- are never deleted any more (157) — they are reversed line by line and
  -- kept as the record — so an order a transfer touches cannot be deleted.

  -- (a) This order was itself created by a transfer.
  SELECT CASE
           WHEN v_order.status = 'cancelled' AND v_order.completion_via = 'transfer_reversed' THEN
             'This order was created by transfer ' || t.transfer_number
             || ' and that transfer has been fully reversed. The order is kept as a record of the reversal and cannot be deleted.'
           ELSE
             'This order was created by transfer ' || t.transfer_number
             || ', which moved the material here from order '
             || COALESCE(src.reference_number, '(unknown)')
             || COALESCE(' (' || sv.name || ')', '')
             || ', so it cannot be deleted. To undo the transfer, open Job Work Transfers and use Reverse on '
             || t.transfer_number || ' — the material goes back to '
             || COALESCE(src.reference_number, 'the original order')
             || ' line by line, and once every line is reversed this order is deactivated.'
         END
    INTO v_msg
  FROM job_work_transfers t
  LEFT JOIN job_work_orders src ON src.id = t.from_job_work_order_id
  LEFT JOIN suppliers sv ON sv.id = t.from_vendor_id
  WHERE t.to_job_work_order_id = p_order_id
  ORDER BY t.created_at
  LIMIT 1;

  IF v_msg IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', v_msg);
  END IF;

  -- (b) Material from this order has been transferred on to another vendor.
  SELECT 'Material from this order has been transferred to another vendor ('
         || string_agg(t.transfer_number || ' to order ' || COALESCE(dst.reference_number, '(unknown)')
                       || COALESCE(' / ' || dv.name, '')
                       || CASE WHEN EXISTS (SELECT 1 FROM job_work_transfer_items ti WHERE ti.job_work_transfer_id = t.id)
                                AND NOT EXISTS (SELECT 1 FROM job_work_transfer_items ti
                                                WHERE ti.job_work_transfer_id = t.id AND ti.reversed_at IS NULL)
                               THEN ', reversed' ELSE '' END,
                       ', ' ORDER BY t.created_at)
         || '), and transfers are kept as a permanent record, so this order cannot be deleted.'
         || CASE WHEN bool_or(EXISTS (SELECT 1 FROM job_work_transfer_items ti
                                      WHERE ti.job_work_transfer_id = t.id AND ti.reversed_at IS NULL))
                 THEN ' To bring the material back, open Job Work Transfers and use Reverse.'
                 ELSE '' END
    INTO v_msg
  FROM job_work_transfers t
  LEFT JOIN job_work_orders dst ON dst.id = t.to_job_work_order_id
  LEFT JOIN suppliers dv ON dv.id = t.to_vendor_id
  WHERE t.from_job_work_order_id = p_order_id
  HAVING count(*) > 0;

  IF v_msg IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', v_msg);
  END IF;

  -- Archive the order snapshot
  INSERT INTO job_work_cancellations (
    original_order_id, reference_number,
    vendor_id, vendor_name,
    company_id, company_name,
    warehouse_id, warehouse_name,
    dispatch_date, expected_return_date, actual_return_date,
    work_description, notes, status,
    cancelled_notes,
    original_created_at, original_created_by,
    original_updated_at, original_updated_by
  )
  SELECT
    v_order.id, v_order.reference_number,
    v_order.vendor_id, s.name,
    v_order.company_id, c.name,
    v_order.warehouse_id, w.name,
    v_order.dispatch_date, v_order.expected_return_date, v_order.actual_return_date,
    v_order.work_description, v_order.notes, v_order.status,
    p_notes,
    v_order.created_at, v_order.created_by,
    v_order.updated_at, v_order.updated_by
  FROM (SELECT 1) AS _dummy
  LEFT JOIN suppliers  s ON s.id = v_order.vendor_id
  LEFT JOIN companies  c ON c.id = v_order.company_id
  LEFT JOIN warehouses w ON w.id = v_order.warehouse_id
  RETURNING id INTO v_cancellation_id;

  -- Archive input line items
  INSERT INTO job_work_cancellation_items (
    cancellation_id, original_item_id,
    item_master_id, item_name,
    material_type_id, material_type_name,
    material_size_id, size_label,
    quantity_sent, quantity_received, unit,
    purchase_line_id, sub_purchase_line_id, job_line_id
  )
  SELECT
    v_cancellation_id, ji.id,
    ji.item_master_id, ji.item_name,
    ji.material_type_id, mt.description,
    ji.material_size_id, ji.size_label,
    ji.quantity_sent, ji.quantity_received, ji.unit,
    ji.purchase_line_id, ji.sub_purchase_line_id, ji.job_line_id
  FROM job_work_items ji
  LEFT JOIN material_types mt ON mt.id = ji.material_type_id
  WHERE ji.job_work_order_id = p_order_id;

  -- Archive output line items
  INSERT INTO job_work_cancellation_output_items (
    cancellation_id, original_item_id,
    item_master_id, item_name,
    material_type_id, material_type_name,
    material_size_id, size_label,
    quantity, unit,
    source_job_line_id, source_purchase_line_ids, notes
  )
  SELECT
    v_cancellation_id, oi.id,
    oi.item_master_id, oi.item_name,
    oi.material_type_id, mt.description,
    oi.material_size_id, oi.size_label,
    oi.quantity, oi.unit,
    oi.source_job_line_id, oi.source_purchase_line_ids, oi.notes
  FROM job_work_output_items oi
  LEFT JOIN material_types mt ON mt.id = oi.material_type_id
  WHERE oi.job_work_order_id = p_order_id;

  -- If this (downstream) order's own input lines drew from another job's
  -- output, restore that source line's quantity_consumed before it's gone
  -- — otherwise deleting a mistaken downstream order would leave the
  -- source line's remaining balance permanently understated forever.
  UPDATE job_work_output_items src
  SET quantity_consumed = GREATEST(0, COALESCE(src.quantity_consumed, 0) - ji.quantity_sent),
      updated_at = NOW()
  FROM job_work_items ji
  WHERE ji.job_work_order_id = p_order_id
    AND ji.source_job_work_output_item_id = src.id;

  -- Remove this order's stock ledger footprint outright — the archive above
  -- already preserves full detail, so there is nothing left to reconcile a
  -- reversal against. JOB_WORK_TRANSFER_OUT is excluded (see header comment
  -- from migration 061).
  DELETE FROM stock_ledger
  WHERE reference_type = 'job_work' AND reference_id = p_order_id
    AND entry_type <> 'JOB_WORK_TRANSFER_OUT';

  -- Hard delete — cascades to job_work_items and job_work_output_items,
  -- firing fn_job_work_item_deleted()/fn_job_work_output_item_deleted() per
  -- row. The flag makes both a no-op, so this whole-order teardown is never
  -- blocked by the new "risky line" rule and never double-posts a per-row
  -- reversal on top of the bulk delete above.
  PERFORM set_config('warecore.skip_job_work_delete_reversal', 'true', true);
  DELETE FROM job_work_orders WHERE id = p_order_id;
  PERFORM set_config('warecore.skip_job_work_delete_reversal', 'false', true);

  RETURN jsonb_build_object('success', true);
END;
$function$;
