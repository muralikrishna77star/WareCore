// ─── Master Data Queries ────────────────────────────────────────────────────

export const COMPANIES_QUERY = `
  query GetCompanies {
    companies(order_by: {name: asc}) {
      id
      name
      code
      short_name
      address
      city
      state
      pincode
      phone
      email
      gstin
      is_active
      created_at
      updated_at
    }
  }
`

export const WAREHOUSES_QUERY = `
  query GetWarehouses {
    warehouses(order_by: {name: asc}) {
      id
      company_id
      name
      address
      city
      state
      is_active
      created_at
      updated_at
      companies {
        id
        name
      }
    }
  }
`

export const SUPPLIERS_QUERY = `
  query GetSuppliers {
    suppliers(order_by: {name: asc}) {
      id
      name
      contact_person
      phone
      email
      address
      city
      state
      pincode
      gstin
      is_active
      created_at
      updated_at
    }
  }
`

export const CUSTOMERS_QUERY = `
  query GetCustomers {
    customers(order_by: {name: asc}) {
      id
      name
      contact_person
      phone
      email
      address
      city
      state
      pincode
      gstin
      is_active
      created_at
      updated_at
    }
  }
`

export const MATERIAL_TYPES_QUERY = `
  query GetMaterialTypes {
    material_types(order_by: {description: asc}) {
      id
      code
      description
      unit
      is_active
      created_at
    }
  }
`

export const MATERIAL_SIZES_QUERY = `
  query GetMaterialSizes {
    material_sizes(order_by: {size_label: asc}) {
      id
      material_type_id
      size_label
      thickness
      width
      is_active
      created_at
      material_types {
        id
        code
        description
      }
    }
  }
`


export const USER_PROFILE_BY_ID_QUERY = `
  query GetUserProfileById($id: uuid!) {
    user_profiles_by_pk(id: $id) {
      id
      full_name
      email
    }
  }
`

export const USER_PROFILES_QUERY = `
  query GetUserProfiles {
    user_profiles(order_by: {full_name: asc}) {
      id
      full_name
      role
      company_id
      warehouse_id
      phone
      is_active
      created_at
      updated_at
      companies {
        id
        name
      }
      warehouses {
        id
        name
      }
    }
  }
`

export const DASHBOARD_STATS_QUERY = `
  query GetDashboardStats {
    v_current_stock {
      company_id
      company_name
      company_code
      current_stock
    }
    purchase_bills_aggregate {
      aggregate {
        count
      }
    }
    transfers_aggregate(where: {status: {_eq: "pending"}}) {
      aggregate {
        count
      }
    }
    job_work_orders_aggregate(where: {status: {_in: ["dispatched", "partial_return"]}}) {
      aggregate {
        count
      }
    }
    dispatch_orders_aggregate(where: {status: {_neq: "cancelled"}}) {
      aggregate {
        count
      }
    }
  }
`

export const CREATE_COMPANY_MUTATION = `
  mutation CreateCompany($name: String!, $code: String!, $short_name: String, $address: String, $city: String, $state: String, $pincode: String, $phone: String, $email: String, $gstin: String) {
    insert_companies_one(object: {
      name: $name
      code: $code
      short_name: $short_name
      address: $address
      city: $city
      state: $state
      pincode: $pincode
      phone: $phone
      email: $email
      gstin: $gstin
    }) {
      id
      name
      code
    }
  }
`

export const UPDATE_COMPANY_MUTATION = `
  mutation UpdateCompany($id: uuid!, $name: String!, $code: String!, $short_name: String, $address: String, $city: String, $state: String, $pincode: String, $phone: String, $email: String, $gstin: String, $is_active: Boolean) {
    update_companies_by_pk(pk_columns: {id: $id}, _set: {
      name: $name code: $code short_name: $short_name address: $address
      city: $city state: $state pincode: $pincode phone: $phone email: $email gstin: $gstin is_active: $is_active
    }) { id name }
  }
`

export const DELETE_COMPANY_MUTATION = `
  mutation DeleteCompany($id: uuid!) {
    delete_companies_by_pk(id: $id) { id }
  }
`

export const UPDATE_WAREHOUSE_MUTATION = `
  mutation UpdateWarehouse($id: uuid!, $name: String!, $company_id: uuid, $address: String, $city: String, $state: String, $is_active: Boolean) {
    update_warehouses_by_pk(pk_columns: {id: $id}, _set: {
      name: $name company_id: $company_id address: $address city: $city state: $state is_active: $is_active
    }) { id name }
  }
`

export const DELETE_WAREHOUSE_MUTATION = `
  mutation DeleteWarehouse($id: uuid!) {
    delete_warehouses_by_pk(id: $id) { id }
  }
`

export const UPDATE_MATERIAL_TYPE_MUTATION = `
  mutation UpdateMaterialType($id: uuid!, $code: String!, $description: String!, $unit: String, $is_active: Boolean) {
    update_material_types_by_pk(pk_columns: {id: $id}, _set: {
      code: $code description: $description unit: $unit is_active: $is_active
    }) { id code description }
  }
`

export const DELETE_MATERIAL_TYPE_MUTATION = `
  mutation DeleteMaterialType($id: uuid!) {
    delete_material_types_by_pk(id: $id) { id }
  }
`

export const CREATE_WAREHOUSE_MUTATION = `
  mutation CreateWarehouse($company_id: uuid!, $name: String!, $address: String, $city: String, $state: String) {
    insert_warehouses_one(object: {
      company_id: $company_id
      name: $name
      address: $address
      city: $city
      state: $state
    }) {
      id
      name
    }
  }
`

export const CREATE_SUPPLIER_MUTATION = `
  mutation CreateSupplier($name: String!, $contact_person: String, $phone: String, $email: String, $address: String, $city: String, $state: String, $pincode: String, $gstin: String) {
    insert_suppliers_one(object: {
      name: $name
      contact_person: $contact_person
      phone: $phone
      email: $email
      address: $address
      city: $city
      state: $state
      pincode: $pincode
      gstin: $gstin
    }) {
      id
      name
    }
  }
`

export const CREATE_CUSTOMER_MUTATION = `
  mutation CreateCustomer($name: String!, $contact_person: String, $phone: String, $email: String, $address: String, $city: String, $state: String, $pincode: String, $gstin: String) {
    insert_customers_one(object: {
      name: $name
      contact_person: $contact_person
      phone: $phone
      email: $email
      address: $address
      city: $city
      state: $state
      pincode: $pincode
      gstin: $gstin
    }) {
      id
      name
    }
  }
`

export const CREATE_USER_PROFILE_MUTATION = `
  mutation CreateUserProfile($id: uuid!, $email: String!, $password_hash: String!, $full_name: String!, $role: String!, $company_id: uuid, $warehouse_id: uuid) {
    insert_user_profiles_one(object: {
      id: $id
      email: $email
      password_hash: $password_hash
      full_name: $full_name
      role: $role
      company_id: $company_id
      warehouse_id: $warehouse_id
    }) {
      id
      full_name
    }
  }
`

export const CREATE_PURCHASE_BILL_MUTATION = `
  mutation CreatePurchaseBill($supplier_id: uuid, $company_id: uuid, $warehouse_id: uuid, $bill_number: String!, $bill_date: date!, $total_quantity: numeric, $total_amount: numeric, $notes: String, $status: String, $created_by: uuid) {
    insert_purchase_bills_one(object: {
      supplier_id: $supplier_id
      company_id: $company_id
      warehouse_id: $warehouse_id
      bill_number: $bill_number
      bill_date: $bill_date
      total_quantity: $total_quantity
      total_amount: $total_amount
      notes: $notes
      status: $status
      created_by: $created_by
    }) {
      id
      bill_number
    }
  }
`

// ─── Active (filtered) lookup queries for forms ─────────────────────────────

export const ACTIVE_COMPANIES_QUERY = `
  query GetActiveCompanies {
    companies(where: {is_active: {_eq: true}}, order_by: {name: asc}) {
      id name code short_name
    }
  }
`

export const ACTIVE_WAREHOUSES_QUERY = `
  query GetActiveWarehouses {
    warehouses(where: {is_active: {_eq: true}}, order_by: {name: asc}) {
      id name company_id
    }
  }
`

export const ACTIVE_SUPPLIERS_QUERY = `
  query GetActiveSuppliers {
    suppliers(where: {is_active: {_eq: true}}, order_by: {name: asc}) {
      id name
    }
  }
`

export const ACTIVE_CUSTOMERS_QUERY = `
  query GetActiveCustomers {
    customers(where: {is_active: {_eq: true}}, order_by: {name: asc}) {
      id name
    }
  }
`

export const ACTIVE_MATERIAL_TYPES_QUERY = `
  query GetActiveMaterialTypes {
    material_types(where: {is_active: {_eq: true}}, order_by: {description: asc}) {
      id code description unit
    }
  }
`

export const ACTIVE_MATERIAL_SIZES_QUERY = `
  query GetActiveMaterialSizes {
    material_sizes(where: {is_active: {_eq: true}}, order_by: {size_label: asc}) {
      id material_type_id size_label thickness width
    }
  }
`

export const ACTIVE_ITEM_MASTER_QUERY = `
  query GetActiveItemMaster {
    item_master(where: {is_active: {_eq: true}}, order_by: {item_name: asc}) {
      id
      item_code
      item_name
      material_type_id
      material_size_id
      size_label
      unit
      is_active
      created_at
      material_types { id code description unit }
      material_sizes { id size_label }
    }
  }
`

export const ITEM_MASTER_BY_MATERIAL_TYPE_QUERY = `
  query GetItemMasterByMaterialType($material_type_id: uuid!) {
    item_master(where: {material_type_id: {_eq: $material_type_id}, is_active: {_eq: true}}, order_by: {item_name: asc}) {
      id
      item_code
      item_name
      material_type_id
      material_size_id
      size_label
      unit
      is_active
      created_at
      material_types { id code description unit }
      material_sizes { id size_label }
    }
  }
`

export const CREATE_ITEM_MASTER_MUTATION = `
  mutation CreateItemMaster($item_code: String!, $item_name: String!, $material_type_id: uuid!, $material_size_id: uuid, $size_label: String, $unit: String, $description: String) {
    insert_item_master_one(object: {
      item_code: $item_code
      item_name: $item_name
      material_type_id: $material_type_id
      material_size_id: $material_size_id
      size_label: $size_label
      unit: $unit
      description: $description
    }) {
      id
      item_code
      item_name
      material_size_id
      size_label
    }
  }
`

export const ITEM_MASTER_BY_ID_QUERY = `
  query GetItemMasterById($id: uuid!) {
    item_master_by_pk(id: $id) {
      id
      item_code
      item_name
      material_type_id
      material_size_id
      size_label
      unit
      description
      is_active
      material_types { id code description }
      material_sizes { id size_label }
    }
  }
`

export const UPDATE_ITEM_MASTER_MUTATION = `
  mutation UpdateItemMaster($id: uuid!, $item_name: String!, $unit: String!) {
    update_item_master_by_pk(
      pk_columns: { id: $id }
      _set: { item_name: $item_name, unit: $unit }
    ) {
      id
      item_name
      unit
    }
  }
`

export const ITEM_MASTERS_QUERY = `
  query GetItemMasters {
    item_master(order_by: {item_code: asc}) {
      id
      item_code
      item_name
      material_type_id
      material_size_id
      size_label
      unit
      is_active
      material_types {
        id
        code
        description
      }
      material_sizes {
        id
        size_label
      }
    }
  }
`

// ─── Purchase Bills ──────────────────────────────────────────────────────────

export const PURCHASE_BILLS_MAX_BILL_DATE_QUERY = `
  query GetPurchaseBillsMaxBillDate {
    purchase_bills_aggregate { aggregate { max { bill_date } min { bill_date } } }
  }
`

export const PURCHASE_BILLS_QUERY = `
  query GetPurchaseBills($where: purchase_bills_bool_exp = {}) {
    purchase_bills(where: $where, order_by: {bill_date: desc}, limit: 500) {
      id bill_number bill_date total_quantity total_amount notes created_at created_by updated_at updated_by status
      companies { id name code }
      warehouses { id name }
      suppliers { id name }
      purchase_bill_items(order_by: {id: asc}) {
        id item_name purchase_line_id item_master_id
      }
    }
  }
`

export const PURCHASE_BILL_BY_ID_QUERY = `
  query GetPurchaseBillById($id: uuid!) {
    purchase_bills_by_pk(id: $id) {
      id bill_number bill_date total_quantity total_amount notes created_at created_by updated_at updated_by
      status cancelled_at cancelled_notes
      companies { name }
      warehouses { name }
      suppliers { name }
    }
  }
`

export const PURCHASE_BILL_ITEMS_QUERY = `
  query GetPurchaseBillItems($bill_id: uuid!) {
    purchase_bill_items(where: {bill_id: {_eq: $bill_id}}, order_by: {id: asc}) {
      id bill_id quantity received_quantity rate amount notes size_label item_name purchase_line_id item_master_id
      material_types { description }
      item_master { item_code }
    }
  }
`

export const CREATE_PURCHASE_BILL_ITEMS_MUTATION = `
  mutation CreatePurchaseBillItems($objects: [purchase_bill_items_insert_input!]!) {
    insert_purchase_bill_items(objects: $objects) {
      affected_rows
      returning { 
        id 
        purchase_line_id
        item_name 
        material_types { description } 
      }
    }
  }
`

export const PURCHASE_BILL_FOR_EDIT_QUERY = `
  query GetPurchaseBillForEdit($id: uuid!) {
    purchase_bills_by_pk(id: $id) {
      id bill_number bill_date notes status
      company_id warehouse_id supplier_id
      companies { name }
      warehouses { name }
      suppliers { name }
      purchase_bill_items(order_by: {id: asc}) {
        id purchase_line_id
        item_master_id item_name
        material_type_id material_size_id size_label
        quantity received_quantity rate amount notes
        tax_rate_id taxable_value
        cgst_rate cgst_amount sgst_rate sgst_amount
        tds_rate tds_amount total_with_tax
      }
    }
  }
`

export const UPDATE_PURCHASE_BILL_MUTATION = `
  mutation UpdatePurchaseBill($id: uuid!, $supplier_id: uuid, $company_id: uuid, $warehouse_id: uuid, $bill_number: String!, $bill_date: date!, $notes: String, $status: String!) {
    update_purchase_bills_by_pk(pk_columns: {id: $id}, _set: {
      supplier_id: $supplier_id
      company_id: $company_id
      warehouse_id: $warehouse_id
      bill_number: $bill_number
      bill_date: $bill_date
      notes: $notes
      status: $status
    }) {
      id bill_number status
    }
  }
`

export const DELETE_PURCHASE_BILL_ITEMS_MUTATION = `
  mutation DeletePurchaseBillItems($bill_id: uuid!) {
    delete_purchase_bill_items(where: {bill_id: {_eq: $bill_id}}) {
      affected_rows
    }
  }
`

// ─── Material Management ─────────────────────────────────────────────────────

export const CREATE_MATERIAL_TYPE_MUTATION = `
  mutation CreateMaterialType($code: String!, $description: String!, $unit: String) {
    insert_material_types_one(object: {
      code: $code
      description: $description
      unit: $unit
    }) {
      id code description unit
    }
  }
`

export const UPDATE_MATERIAL_SIZE_MUTATION = `
  mutation UpdateMaterialSize($id: uuid!, $size_label: String!, $material_type_id: uuid!, $thickness: numeric, $width: numeric, $is_active: Boolean) {
    update_material_sizes_by_pk(pk_columns: {id: $id}, _set: {
      size_label: $size_label material_type_id: $material_type_id thickness: $thickness width: $width is_active: $is_active
    }) { id size_label }
  }
`

export const DELETE_MATERIAL_SIZE_MUTATION = `
  mutation DeleteMaterialSize($id: uuid!) {
    delete_material_sizes_by_pk(id: $id) { id }
  }
`

export const CREATE_MATERIAL_SIZE_MUTATION = `
  mutation CreateMaterialSize($material_type_id: uuid!, $size_label: String!, $thickness: numeric, $width: numeric) {
    insert_material_sizes_one(object: {
      material_type_id: $material_type_id
      size_label: $size_label
      thickness: $thickness
      width: $width
    }) {
      id material_type_id size_label thickness width
    }
  }
`


// ─── Transfers ───────────────────────────────────────────────────────────────

export const TRANSFERS_MAX_CREATED_QUERY = `
  query GetTransfersMaxCreated {
    transfers_aggregate { aggregate { max { created_at } } }
  }
`

export const TRANSFERS_QUERY = `
  query GetTransfers($where: transfers_bool_exp = {}) {
    transfers(where: $where, order_by: {transfer_date: desc}, limit: 500) {
      id transfer_date status notes created_at created_by updated_at
      from_company: companies_from { name code }
      to_company: companies_to { name code }
      from_warehouse: warehouses_from { name }
      to_warehouse: warehouses_to { name }
      transfer_items {
        quantity size_label
        material_types { description }
        material_sizes { size_label }
      }
    }
  }
`

export const TRANSFER_BY_ID_QUERY = `
  query GetTransferById($id: uuid!) {
    transfers_by_pk(id: $id) {
      id transfer_date status notes created_at created_by updated_at
      from_company: companies_from { name }
      to_company: companies_to { name }
      from_warehouse: warehouses_from { name }
      to_warehouse: warehouses_to { name }
    }
  }
`

export const TRANSFER_ITEMS_QUERY = `
  query GetTransferItems($transfer_id: uuid!) {
    transfer_items(where: {transfer_id: {_eq: $transfer_id}}, order_by: {id: asc}) {
      id transfer_id quantity notes size_label
      item_master_id item_name purchase_line_id
      material_types { description }
      material_sizes { size_label }
      item_master { item_code }
    }
  }
`

export const CREATE_TRANSFER_MUTATION = `
  mutation CreateTransfer($from_company_id: uuid, $to_company_id: uuid, $from_warehouse_id: uuid, $to_warehouse_id: uuid, $transfer_date: date!, $status: String!, $notes: String) {
    insert_transfers_one(object: {
      from_company_id: $from_company_id
      to_company_id: $to_company_id
      from_warehouse_id: $from_warehouse_id
      to_warehouse_id: $to_warehouse_id
      transfer_date: $transfer_date
      status: $status
      notes: $notes
    }) { id }
  }
`

export const CREATE_TRANSFER_ITEMS_MUTATION = `
  mutation CreateTransferItems($objects: [transfer_items_insert_input!]!) {
    insert_transfer_items(objects: $objects) { affected_rows }
  }
`

export const UPDATE_TRANSFER_STATUS_MUTATION = `
  mutation UpdateTransferStatus($id: uuid!, $status: String!, $updated_at: timestamptz!) {
    update_transfers_by_pk(pk_columns: {id: $id}, _set: {status: $status, updated_at: $updated_at}) {
      id status
    }
  }
`

// ─── Dispatch Orders ─────────────────────────────────────────────────────────

export const DISPATCH_ORDERS_DISPATCH_DATE_BOUNDS_QUERY = `
  query GetDispatchOrdersDispatchDateBounds {
    dispatch_orders_aggregate { aggregate { max { dispatch_date } min { dispatch_date } } }
  }
`

export const DISPATCH_ORDERS_QUERY = `
  query GetDispatchOrders($where: dispatch_orders_bool_exp = {}) {
    dispatch_orders(where: $where, order_by: {dispatch_date: desc}, limit: 500) {
      id dispatch_date vehicle_number driver_name notes created_at created_by updated_at updated_by status sale_ref_id
      is_vendor_direct source_job_work_order_id
      companies { name code }
      customers { name }
      dispatch_items {
        quantity amount
      }
    }
  }
`

export const DISPATCH_ORDER_BY_ID_QUERY = `
  query GetDispatchOrderById($id: uuid!) {
    dispatch_orders_by_pk(id: $id) {
      id dispatch_date vehicle_number driver_name notes created_at created_by updated_at updated_by
      invoice_number status cancelled_at cancelled_notes sale_ref_id
      is_vendor_direct source_job_work_order_id
      companies { name }
      warehouses { name }
      customers { name }
    }
  }
`

export const DISPATCH_ITEMS_QUERY = `
  query GetDispatchItems($dispatch_order_id: uuid!) {
    dispatch_items(where: {dispatch_order_id: {_eq: $dispatch_order_id}}, order_by: {id: asc}) {
      id dispatch_order_id item_name item_master_id purchase_line_id sale_line_id sub_purchase_line_id quantity rate amount notes size_label
      material_types { description }
      item_master { item_code }
    }
  }
`

// Customer returns (migration 173). Only create_sale_return() /
// cancel_sale_return() write these tables — never insert/update them from
// the client, that would bypass the stock posting and its guards.
export const SALE_RETURNS_BY_DISPATCH_QUERY = `
  query GetSaleReturnsByDispatch($dispatch_order_id: uuid!) {
    sale_returns(where: {dispatch_order_id: {_eq: $dispatch_order_id}}, order_by: [{return_date: desc}, {created_at: desc}]) {
      id return_number return_date reason status total_quantity total_amount created_at cancelled_at cancelled_notes
      sale_return_items(order_by: {created_at: asc}) {
        id dispatch_item_id quantity unit
      }
    }
  }
`

export const SALE_RETURNS_LIST_QUERY = `
  query GetSaleReturns {
    sale_returns(order_by: [{return_date: desc}, {created_at: desc}]) {
      id return_number dispatch_order_id invoice_number return_date reason status
      total_quantity total_amount created_at created_by cancelled_at cancelled_by
      companies { name }
      warehouses { name }
      customers { name }
    }
  }
`

export const SALE_RETURN_BY_ID_QUERY = `
  query GetSaleReturnById($id: uuid!) {
    sale_returns_by_pk(id: $id) {
      id return_number dispatch_order_id invoice_number return_date reason notes status
      total_quantity total_amount created_at created_by cancelled_at cancelled_notes cancelled_by
      companies { name }
      warehouses { name }
      customers { name }
      sale_return_items(order_by: {created_at: asc}) {
        id dispatch_item_id item_master_id item_name sale_line_id purchase_line_id size_label
        quantity unit rate amount taxable_value total_with_tax notes
        material_types { description }
        item_master { item_code }
      }
    }
  }
`

export const PURCHASE_LINE_STOCK_QUERY = `
  query GetPurchaseLineStock($purchase_line_id: String!) {
    stock_ledger_aggregate(where: {purchase_line_id: {_eq: $purchase_line_id}}) {
      aggregate {
        sum {
          quantity
        }
      }
    }
  }
`

export const CREATE_DISPATCH_ORDER_MUTATION = `
  mutation CreateDispatchOrder($company_id: uuid, $warehouse_id: uuid, $customer_id: uuid, $invoice_number: String, $dispatch_date: date!, $vehicle_number: String, $driver_name: String, $total_quantity: numeric, $total_amount: numeric, $notes: String, $status: String, $sale_ref_id: String, $created_by: uuid, $is_vendor_direct: Boolean = false, $source_job_work_order_id: uuid) {
    insert_dispatch_orders_one(object: {
      company_id: $company_id
      warehouse_id: $warehouse_id
      customer_id: $customer_id
      invoice_number: $invoice_number
      dispatch_date: $dispatch_date
      vehicle_number: $vehicle_number
      driver_name: $driver_name
      total_quantity: $total_quantity
      total_amount: $total_amount
      notes: $notes
      status: $status
      sale_ref_id: $sale_ref_id
      created_by: $created_by
      is_vendor_direct: $is_vendor_direct
      source_job_work_order_id: $source_job_work_order_id
    }) { id invoice_number status }
  }
`

export const ACTIVE_JOB_WORK_ORDERS_PENDING_QUERY = `
  query GetActiveJobWorkOrdersPending {
    job_work_orders(
      where: { status: { _in: ["dispatched", "partial_return"] } }
      order_by: { dispatch_date: desc }
    ) {
      id reference_number dispatch_date status
      vendor_id company_id warehouse_id
      companies { id name code }
      warehouses { id name }
      suppliers { name }
      job_work_items(order_by: { id: asc }) {
        id item_name purchase_line_id sub_purchase_line_id job_line_id
        material_type_id material_size_id size_label
        quantity_sent quantity_received quantity_transferred_out unit
        item_master_id
        material_types { id description code unit }
      }
    }
  }
`

export const CREATE_DISPATCH_ITEMS_MUTATION = `
  mutation CreateDispatchItems($objects: [dispatch_items_insert_input!]!) {
    insert_dispatch_items(objects: $objects) { affected_rows }
  }
`

export const GET_DISPATCH_ORDER_FOR_EDIT_QUERY = `
  query GetDispatchOrderForEdit($id: uuid!) {
    dispatch_orders_by_pk(id: $id) {
      id invoice_number dispatch_date status notes vehicle_number driver_name sale_ref_id
      company_id warehouse_id customer_id
      dispatch_items(order_by: {id: asc}) {
        id sale_line_id purchase_line_id item_master_id item_name
        material_type_id material_size_id size_label
        quantity rate amount notes tax_rate_id
        taxable_value cgst_rate cgst_amount sgst_rate sgst_amount tcs_rate tcs_amount total_with_tax
        item_master { item_code }
      }
    }
  }
`

export const UPDATE_DISPATCH_ORDER_MUTATION = `
  mutation UpdateDispatchOrder($id: uuid!, $invoice_number: String, $dispatch_date: date!, $vehicle_number: String, $driver_name: String, $total_quantity: numeric, $total_amount: numeric, $notes: String, $status: String, $company_id: uuid, $warehouse_id: uuid, $customer_id: uuid, $sale_ref_id: String) {
    update_dispatch_orders_by_pk(
      pk_columns: { id: $id }
      _set: {
        invoice_number: $invoice_number
        dispatch_date: $dispatch_date
        vehicle_number: $vehicle_number
        driver_name: $driver_name
        total_quantity: $total_quantity
        total_amount: $total_amount
        notes: $notes
        status: $status
        company_id: $company_id
        warehouse_id: $warehouse_id
        customer_id: $customer_id
        sale_ref_id: $sale_ref_id
      }
    ) { id status }
  }
`

export const DELETE_DISPATCH_ITEMS_BY_ORDER_MUTATION = `
  mutation DeleteDispatchItemsByOrder($dispatch_order_id: uuid!) {
    delete_dispatch_items(where: {dispatch_order_id: {_eq: $dispatch_order_id}}) {
      affected_rows
    }
  }
`

// ─── Available purchase lines for sale dispatch ──────────────────────────────

// bill_date and the supplier's name ride along so the Sale Entry purchase-line
// picker can show where a line came from — a bare "CR0125-0080" means nothing
// to the person choosing, and several lines of the same item differ only by
// which bill and supplier they arrived on.
export const PURCHASE_BILL_ITEMS_FOR_DISPATCH_QUERY = `
  query GetPurchaseBillItemsForDispatch {
    purchase_bill_items(
      where: { purchase_bill: { status: { _eq: "active" } } }
      order_by: { created_at: desc }
    ) {
      id
      purchase_line_id
      item_name
      item_master_id
      material_type_id
      material_size_id
      size_label
      purchase_bill {
        bill_date
        bill_number
        supplier { name }
      }
    }
  }
`

// company_id is included (though this stays deliberately un-filtered by
// company) so callers can warn when a purchase line's stock is recorded
// under a different company than the order being created — the two
// companies here informally share inventory, so this must warn, not block.
export const STOCK_LEDGER_LINE_QUANTITIES_QUERY = `
  query GetStockLedgerLineQuantities {
    stock_ledger {
      purchase_line_id
      material_type_id
      material_size_id
      size_label
      quantity
      company_id
    }
  }
`

// Job-work output items (e.g. slit/sheared material produced from job work,
// not purchased directly) have no purchase_bill_items row of their own. When
// an output blends >1 source purchase line, its stock_ledger JOB_WORK_OUTPUT_IN
// entry is posted with purchase_line_id NULL (see
// fn_job_work_output_item_to_ledger) — this query supplies the item-identity
// "template" (item_name/item_master_id/material) that purchase_bill_items
// would otherwise provide, so that stock is still sellable from the Sale screen.
export const JOB_WORK_OUTPUT_ITEMS_FOR_DISPATCH_QUERY = `
  query GetJobWorkOutputItemsForDispatch {
    job_work_output_items(order_by: { created_at: desc }) {
      id
      item_name
      item_master_id
      material_type_id
      material_size_id
      size_label
    }
  }
`

// ─── Sequence helpers (fetch existing IDs to compute next global counter) ────

export const ALL_BILL_NUMBERS_QUERY = `
  query GetAllBillNumbers {
    purchase_bills(order_by: {created_at: desc}) {
      bill_number
    }
  }
`

export const ALL_PURCHASE_LINE_IDS_QUERY = `
  query GetAllPurchaseLineIds {
    purchase_bill_items {
      purchase_line_id
      material_type_id
      material_size_id
    }
  }
`

export const ALL_JOB_WORK_LINE_IDS_QUERY = `
  query GetAllJobWorkLineIds {
    job_work_items {
      job_line_id
    }
  }
`

export const ALL_INVOICE_NUMBERS_QUERY = `
  query GetAllInvoiceNumbers {
    dispatch_orders(order_by: {created_at: desc}) {
      invoice_number
    }
  }
`

export const ALL_SALE_LINE_IDS_QUERY = `
  query GetAllSaleLineIds {
    dispatch_items {
      sale_line_id
    }
  }
`
export const FINANCIAL_ENTRIES_QUERY = `
  query GetFinancialEntries {
    financial_entries(order_by: {entry_date: desc, created_at: desc}, limit: 100) {
      id
      company_id
      supplier_id
      customer_id
      entry_type
      reference_type
      reference_id
      reference_number
      purchase_line_id
      sub_purchase_line_id
      amount
      entry_date
      payment_mode
      notes
      created_at
      updated_at
    }
  }
`

export const CREATE_FINANCIAL_ENTRY_MUTATION = `
  mutation CreateFinancialEntry(
    $company_id: uuid!,
    $supplier_id: uuid,
    $customer_id: uuid,
    $entry_type: String!,
    $reference_type: String!,
    $reference_id: uuid,
    $reference_number: String,
    $purchase_line_id: String,
    $sub_purchase_line_id: String,
    $amount: numeric!,
    $entry_date: date!,
    $payment_mode: String,
    $notes: String
  ) {
    insert_financial_entries_one(object: {
      company_id: $company_id
      supplier_id: $supplier_id
      customer_id: $customer_id
      entry_type: $entry_type
      reference_type: $reference_type
      reference_id: $reference_id
      reference_number: $reference_number
      purchase_line_id: $purchase_line_id
      sub_purchase_line_id: $sub_purchase_line_id
      amount: $amount
      entry_date: $entry_date
      payment_mode: $payment_mode
      notes: $notes
    }) {
      id
      company_id
      supplier_id
      customer_id
      entry_type
      reference_type
      reference_id
      reference_number
      purchase_line_id
      sub_purchase_line_id
      amount
      entry_date
      payment_mode
      notes
      created_at
      updated_at
    }
  }
`
export const UPDATE_CUSTOMER_MUTATION = `
  mutation UpdateCustomer($id: uuid!, $name: String!, $contact_person: String, $phone: String, $email: String, $address: String, $city: String, $state: String, $pincode: String, $gstin: String, $is_active: Boolean) {
    update_customers_by_pk(pk_columns: {id: $id}, _set: {
      name: $name contact_person: $contact_person phone: $phone email: $email
      address: $address city: $city state: $state pincode: $pincode gstin: $gstin is_active: $is_active
    }) { id name is_active }
  }
`

export const DELETE_CUSTOMER_MUTATION = `
  mutation DeleteCustomer($id: uuid!) {
    delete_customers_by_pk(id: $id) { id }
  }
`

export const UPDATE_SUPPLIER_MUTATION = `
  mutation UpdateSupplier($id: uuid!, $name: String!, $contact_person: String, $phone: String, $email: String, $address: String, $city: String, $state: String, $pincode: String, $gstin: String, $is_active: Boolean) {
    update_suppliers_by_pk(pk_columns: {id: $id}, _set: {
      name: $name contact_person: $contact_person phone: $phone email: $email
      address: $address city: $city state: $state pincode: $pincode gstin: $gstin is_active: $is_active
    }) { id name is_active }
  }
`

export const DELETE_SUPPLIER_MUTATION = `
  mutation DeleteSupplier($id: uuid!) {
    delete_suppliers_by_pk(id: $id) { id }
  }
`

// ─── Suppliers & Customers admin list queries ────────────────────────────────

export const SUPPLIERS_LIST_QUERY = `
  query GetSuppliersList {
    suppliers(order_by: {name: asc}) {
      id name contact_person phone email city state gstin is_active created_at
    }
  }
`

export const CUSTOMERS_LIST_QUERY = `
  query GetCustomersList {
    customers(order_by: {name: asc}) {
      id name contact_person phone email city state gstin is_active created_at
    }
  }
`

// ─── Job Work Orders ─────────────────────────────────────────────────────────

export const JOB_WORK_ORDERS_DISPATCH_DATE_BOUNDS_QUERY = `
  query GetJobWorkOrdersDispatchDateBounds {
    job_work_orders_aggregate { aggregate { max { dispatch_date } min { dispatch_date } } }
  }
`

export const JOB_WORK_ORDERS_QUERY = `
  query GetJobWorkOrders($where: job_work_orders_bool_exp = {}) {
    job_work_orders(where: $where, order_by: {dispatch_date: desc}, limit: 500) {
      id reference_number dispatch_date expected_return_date actual_return_date status completion_via notes created_at created_by updated_at updated_by vendor_id
      companies { name code }
      suppliers { name }
      job_work_items {
        quantity_sent quantity_received quantity_transferred_out size_label
        material_types { description }
        material_sizes { size_label }
      }
    }
  }
`

export const JOB_WORK_ORDER_BY_ID_QUERY = `
  query GetJobWorkOrderById($id: uuid!) {
    job_work_orders_by_pk(id: $id) {
      id reference_number dispatch_date expected_return_date actual_return_date status completion_via notes created_at created_by updated_at updated_by
      company_id warehouse_id vendor_id
      companies { name }
      warehouses { name }
      suppliers { name }
    }
  }
`

export const JOB_WORK_ITEMS_QUERY = `
  query GetJobWorkItems($job_work_order_id: uuid!) {
    job_work_items(where: {job_work_order_id: {_eq: $job_work_order_id}}, order_by: {id: asc}) {
      id job_work_order_id purchase_line_id sub_purchase_line_id job_line_id quantity_sent quantity_received quantity_transferred_out received_date size_label unit is_transfer_line
      item_master_id item_name material_type_id material_size_id
      material_types { description }
      material_sizes { size_label }
      item_master { item_code }
    }
  }
`

// Job Work order Activity (src/lib/jobWorkActivity.ts): every ledger row the
// order owns, the SALE_OUT rows of its vendor-direct dispatches (so a
// "virtual return" can be shown as the sale it really is), and the transfers
// it's on either side of (for the counterparty vendor's name).
export const JOB_WORK_ORDER_LEDGER_QUERY = `
  query GetJobWorkOrderLedger($id: uuid!) {
    stock_ledger(
      where: {reference_type: {_eq: "job_work"}, reference_id: {_eq: $id}}
      order_by: [{entry_date: asc}, {created_at: asc}]
    ) {
      id entry_type quantity entry_date created_at notes
      material_type_id material_size_id size_label purchase_line_id sub_purchase_line_id
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

export const JOB_WORK_ORDER_DIRECT_DISPATCHES_QUERY = `
  query GetJobWorkOrderDirectDispatches($id: uuid!) {
    dispatch_orders(where: {source_job_work_order_id: {_eq: $id}, is_vendor_direct: {_eq: true}}) {
      id
      customers { name }
    }
  }
`

export const DISPATCH_SALE_LEDGER_QUERY = `
  query GetDispatchSaleLedger($ids: [uuid!]!) {
    stock_ledger(where: {reference_type: {_eq: "dispatch"}, entry_type: {_eq: "SALE_OUT"}, reference_id: {_in: $ids}}) {
      reference_id reference_number entry_date quantity purchase_line_id
    }
  }
`

export const JOB_WORK_ORDER_TRANSFERS_QUERY = `
  query GetJobWorkOrderTransfers($id: uuid!) {
    job_work_transfers(where: {_or: [{from_job_work_order_id: {_eq: $id}}, {to_job_work_order_id: {_eq: $id}}]}) {
      id
      transfer_number
      transfer_date
      from_job_work_order_id
      to_job_work_order_id
      from_job_work_order { reference_number }
      to_job_work_order { reference_number }
      from_vendor_id
      to_vendor_id
      from_vendor { name }
      to_vendor { name }
      job_work_transfer_items {
        id purchase_line_id sub_purchase_line_id item_master_id item_name size_label quantity_transferred unit
        reversed_at reversal_notes
      }
    }
  }
`

export const GET_JOB_WORK_ORDER_FOR_EDIT_QUERY = `
  query GetJobWorkOrderForEdit($id: uuid!) {
    job_work_orders_by_pk(id: $id) {
      id reference_number status
      company_id warehouse_id vendor_id
      dispatch_date expected_return_date work_description notes
      job_work_items(order_by: {id: asc}) {
        id purchase_line_id sub_purchase_line_id job_line_id
        item_master_id item_name
        material_type_id material_size_id size_label
        quantity_sent quantity_received quantity_transferred_out received_date unit notes
        is_transfer_line
        item_master { item_code }
      }
      job_work_output_items(order_by: {created_at: asc}) {
        id item_master_id item_name
        material_type_id material_size_id size_label
        quantity unit source_job_line_id notes received_date
        item_master { item_code }
      }
    }
  }
`

// Vendor-direct-sale contributions to this order's return quantities —
// used by Edit Order to floor each line's Qty Returned input at whatever's
// already been sold direct from the vendor (that portion can't be edited
// down, it's a separate flow's ledger row).
export const JOB_WORK_VENDOR_DIRECT_RETURNS_QUERY = `
  query GetJobWorkVendorDirectReturns($job_work_order_id: uuid!) {
    stock_ledger(where: {
      reference_type: {_eq: "job_work"},
      reference_id: {_eq: $job_work_order_id},
      entry_type: {_eq: "JOB_WORK_RETURN_IN"},
      notes: {_eq: "Vendor direct sale — virtual return"}
    }) {
      purchase_line_id
      quantity
    }
  }
`

export const UPDATE_JOB_WORK_ITEM_MUTATION = `
  mutation UpdateJobWorkItem($id: uuid!, $quantity_received: numeric!, $received_date: date) {
    update_job_work_items_by_pk(pk_columns: {id: $id}, _set: {quantity_received: $quantity_received, received_date: $received_date}) {
      id quantity_received received_date
    }
  }
`

export const UPDATE_JOB_WORK_ORDER_STATUS_MUTATION = `
  mutation UpdateJobWorkOrderStatus($id: uuid!, $status: String!, $actual_return_date: date) {
    update_job_work_orders_by_pk(pk_columns: {id: $id}, _set: {status: $status, actual_return_date: $actual_return_date}) {
      id status
    }
  }
`

export const VENDOR_STOCK_QUERY = `
  query GetVendorStock {
    v_stock_at_vendors {
      vendor_name
      material_type_name
      size_label
      pending_quantity
    }
  }
`

export const ALL_PURCHASE_BILL_ITEM_LINES_QUERY = `
  query GetAllPurchaseBillItemLines {
    purchase_bill_items(
      where: { item_master_id: { _is_null: false }, purchase_line_id: { _is_null: false } }
    ) {
      item_master_id
      purchase_line_id
    }
  }
`

// company_id is included (though this stays deliberately un-filtered by
// company) so callers can warn when a purchase line's stock is recorded
// under a different company than the order being created — the two
// companies here informally share inventory, so this must warn, not block.
export const ALL_STOCK_BY_PURCHASE_LINE_QUERY = `
  query GetAllStockByPurchaseLine {
    stock_ledger(where: { purchase_line_id: { _is_null: false } }) {
      purchase_line_id
      quantity
      company_id
    }
  }
`

// bill_date comes back with each line so the Job Work form can grey out a
// purchase line invoiced after the order's dispatch date — migration 117's
// trigger refuses those at the database, and without this the user only
// finds out when the save fails.
export const ITEM_PURCHASE_LINES_QUERY = `
  query GetItemPurchaseLines($item_master_id: uuid!) {
    purchase_bill_items(
      where: { item_master_id: { _eq: $item_master_id }, purchase_line_id: { _is_null: false } }
      distinct_on: [purchase_line_id]
    ) {
      purchase_line_id
      purchase_bill { bill_date }
    }
  }
`

export const PURCHASE_LINES_STOCK_QUERY = `
  query GetPurchaseLinesStock($purchase_line_ids: [String!]!) {
    stock_ledger(where: { purchase_line_id: { _in: $purchase_line_ids } }) {
      purchase_line_id
      quantity
      company_id
    }
  }
`

export const JOB_WORK_OUTPUT_ITEMS_QUERY = `
  query GetJobWorkOutputItems($job_work_order_id: uuid!) {
    job_work_output_items(
      where: { job_work_order_id: { _eq: $job_work_order_id } }
      order_by: { created_at: asc }
    ) {
      id job_work_order_id item_master_id item_name
      material_type_id material_size_id size_label
      quantity quantity_consumed unit source_job_line_id notes received_date
      material_types { description }
      material_sizes { size_label }
      item_master { item_code }
    }
  }
`

// Downstream job_work_items rows sourced from a given set of output items —
// i.e. the "sent onward" trail for each produced line (migration 138).
export const JOB_WORK_ITEMS_FROM_OUTPUT_QUERY = `
  query GetJobWorkItemsFromOutput($output_item_ids: [uuid!]!) {
    job_work_items(
      where: { source_job_work_output_item_id: { _in: $output_item_ids } }
      order_by: { created_at: asc }
    ) {
      id job_work_order_id source_job_work_output_item_id
      quantity_sent unit job_line_id created_at
    }
  }
`

// ─── Job Work Vendor Transfers ───────────────────────────────────────────────

export const UPDATE_JOB_WORK_ITEM_TRANSFERRED_OUT_MUTATION = `
  mutation UpdateJobWorkItemTransferredOut($id: uuid!, $quantity_transferred_out: numeric!) {
    update_job_work_items_by_pk(pk_columns: {id: $id}, _set: {quantity_transferred_out: $quantity_transferred_out}) {
      id quantity_transferred_out
    }
  }
`

export const CREATE_JOB_WORK_TRANSFER_MUTATION = `
  mutation CreateJobWorkTransfer(
    $transfer_number: String!, $transfer_date: date!,
    $from_job_work_order_id: uuid!, $from_vendor_id: uuid!,
    $to_job_work_order_id: uuid!, $to_vendor_id: uuid!,
    $reason: String, $notes: String, $created_by: uuid
  ) {
    insert_job_work_transfers_one(object: {
      transfer_number: $transfer_number
      transfer_date: $transfer_date
      from_job_work_order_id: $from_job_work_order_id
      from_vendor_id: $from_vendor_id
      to_job_work_order_id: $to_job_work_order_id
      to_vendor_id: $to_vendor_id
      reason: $reason
      notes: $notes
      created_by: $created_by
    }) { id transfer_number }
  }
`

export const CREATE_JOB_WORK_TRANSFER_ITEMS_MUTATION = `
  mutation CreateJobWorkTransferItems($objects: [job_work_transfer_items_insert_input!]!) {
    insert_job_work_transfer_items(objects: $objects) { affected_rows }
  }
`

export const ALL_JOB_WORK_TRANSFER_NUMBERS_QUERY = `
  query GetAllJobWorkTransferNumbers {
    job_work_transfers { transfer_number }
  }
`

export const JOB_WORK_TRANSFERS_FOR_ITEM_QUERY = `
  query GetJobWorkTransfersForItem($item_id: uuid!) {
    job_work_transfer_items(
      where: { from_job_work_item_id: { _eq: $item_id }, reversed_at: { _is_null: true } }
      order_by: { job_work_transfer: { transfer_date: desc } }
    ) {
      id
      item_name
      purchase_line_id
      quantity_transferred
      unit
      job_work_transfer {
        id
        transfer_date
        transfer_number
        to_vendor { name }
        to_job_work_order { id reference_number }
      }
    }
  }
`

export const JOB_WORK_TRANSFERS_QUERY = `
  query GetJobWorkTransfers {
    job_work_transfers(order_by: {transfer_date: desc, created_at: desc}, limit: 500) {
      id transfer_number transfer_date reason notes created_at from_vendor_id to_vendor_id
      from_job_work_order { id reference_number }
      to_job_work_order { id reference_number }
      from_vendor { name }
      to_vendor { name }
      job_work_transfer_items {
        id purchase_line_id sub_purchase_line_id item_master_id item_name quantity_transferred unit size_label
        reversed_at reversal_notes
      }
    }
  }
`

// ─── Stock Ledger / Movements ────────────────────────────────────────────────

export const STOCK_LEDGER_QUERY = `
  query GetStockLedger($where: stock_ledger_bool_exp = {}) {
    stock_ledger(
      where: $where
      order_by: [{entry_date: desc}, {created_at: desc}]
      limit: 200
    ) {
      id entry_type quantity entry_date reference_number reference_type purchase_line_id sub_purchase_line_id size_label notes created_at
      companies { id name code }
      warehouses { name }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

export const STOCK_LEDGER_FILTERED_QUERY = `
  query GetStockLedgerFiltered($where: stock_ledger_bool_exp = {}) {
    stock_ledger(
      where: $where
      order_by: [{entry_date: desc}, {created_at: desc}]
      limit: 200
    ) {
      id entry_type quantity entry_date reference_number reference_type reference_id purchase_line_id sub_purchase_line_id size_label notes material_type_id material_size_id created_at
      companies { id name code }
      warehouses { id name }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

export const STOCK_LEDGER_OPENING_BALANCE_QUERY = `
  query GetStockLedgerOpeningBalance($where: stock_ledger_bool_exp = {}) {
    stock_ledger_aggregate(where: $where) {
      aggregate { sum { quantity } }
    }
  }
`

// Resolve a vendor/status filter to the underlying purchase_bills / job_work_orders ids
// so they can be matched against stock_ledger.reference_id.
export const PURCHASE_BILL_IDS_QUERY = `
  query GetPurchaseBillIds($where: purchase_bills_bool_exp = {}) {
    purchase_bills(where: $where) { id }
  }
`

export const JOB_WORK_ORDER_IDS_QUERY = `
  query GetJobWorkOrderIds($where: job_work_orders_bool_exp = {}) {
    job_work_orders(where: $where) { id }
  }
`

// Batch lookups to enrich stock_ledger rows with vendor / job work status for display.
export const PURCHASE_BILLS_BY_IDS_QUERY = `
  query GetPurchaseBillsByIds($ids: [uuid!]!) {
    purchase_bills(where: {id: {_in: $ids}}) {
      id
      suppliers { name }
    }
  }
`

export const JOB_WORK_ORDERS_BY_IDS_QUERY = `
  query GetJobWorkOrdersByIds($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id
      status
      reference_number
      dispatch_date
      vendor_id
      suppliers { name }
    }
  }
`

// ─── Vendorwise Stock Movement Report ───────────────────────────────────────

export const VENDOR_JOB_WORK_LEDGER_QUERY = `
  query GetVendorJobWorkLedger($where: stock_ledger_bool_exp = {}) {
    stock_ledger(where: $where, order_by: [{entry_date: asc}, {created_at: asc}]) {
      id entry_type quantity entry_date created_at reference_id reference_number notes company_id material_type_id material_size_id purchase_line_id sub_purchase_line_id
      companies { id name code }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

// Job Work Transfer audit trail (migration 056) — used by Vendor Movements
// purely to resolve the counterparty vendor for a JOB_WORK_TRANSFER_OUT/IN
// ledger row (the ledger itself only carries one side of the movement).
// The table is small (an audit log, not a transactional table), so it's
// fetched unfiltered and matched in memory by order + line + quantity.
export const VENDOR_JOB_WORK_TRANSFERS_QUERY = `
  query GetVendorJobWorkTransfers {
    job_work_transfers {
      transfer_number
      from_job_work_order_id
      to_job_work_order_id
      from_vendor { name }
      to_vendor { name }
      job_work_transfer_items {
        purchase_line_id
        sub_purchase_line_id
        quantity_transferred
        reversed_at
      }
    }
  }
`

// Every billed purchase line up to a given date, newest-first — used by
// Vendor Movements to resolve two things from the same result set: the
// exact purchase (date + rate) behind a specific movement's purchase_line_id,
// and the latest purchase (date + rate) per material_type + size for the
// vendor+item summary row's valuation.
export const VENDOR_MOVEMENT_PURCHASE_RATES_QUERY = `
  query GetVendorMovementPurchaseRates($where: purchase_bill_items_bool_exp!) {
    purchase_bill_items(
      where: $where
      order_by: [{ purchase_bill: { bill_date: desc } }, { created_at: desc }]
    ) {
      purchase_line_id
      material_type_id
      material_size_id
      rate
      purchase_bill { bill_date }
    }
  }
`

// The ledger records returns and direct-sale clearances, but older imported job
// work orders do not always have a JOB_WORK_OUT ledger row.  The job-work line
// is the authoritative record of the quantity originally sent to the vendor.
export const VENDOR_JOB_WORK_ITEM_BALANCES_QUERY = `
  query GetVendorJobWorkItemBalances($where: job_work_items_bool_exp = {}) {
    job_work_items(where: $where) {
      quantity_sent
      is_transfer_line
      material_type_id
      material_size_id
      size_label
      material_types { description unit }
      material_sizes { size_label }
      job_work_orders {
        vendor_id
        dispatch_date
        status
        suppliers { name }
        companies { name }
      }
    }
  }
`

export const JOB_WORK_ORDERS_VENDOR_INFO_QUERY = `
  query GetJobWorkOrdersVendorInfo($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id
      vendor_id
      company_id
      suppliers { name }
      companies { name code }
    }
  }
`

export const DISPATCH_ORDERS_VENDOR_INFO_QUERY = `
  query GetDispatchOrdersVendorInfo($ids: [uuid!]!) {
    dispatch_orders(where: {id: {_in: $ids}}) {
      id
      is_vendor_direct
      source_job_work_order_id
      customers { name }
    }
  }
`

export const RECENT_MOVEMENTS_QUERY = `
  query GetRecentMovements {
    stock_ledger(order_by: {created_at: desc}, limit: 10) {
      id entry_type quantity entry_date reference_number reference_type reference_id purchase_line_id sub_purchase_line_id size_label
      companies { name }
      warehouses { name }
      material_types { description unit }
    }
  }
`

// ─── Inventory / Reports ─────────────────────────────────────────────────────

export const CURRENT_STOCK_QUERY = `
  query GetCurrentStock {
    v_current_stock(order_by: {company_name: asc}) {
      company_id company_name company_code
      warehouse_id warehouse_name
      material_type_id material_type_name unit
      size_label current_stock
    }
  }
`

export const REPORTS_QUERY = `
  query GetReports {
    v_current_stock {
      company_name company_code material_type_name unit size_label current_stock
    }
    v_stock_at_vendors {
      vendor_name material_type_name size_label pending_quantity
    }
    purchase_bills(where: {status: {_eq: "active"}}, order_by: {bill_date: desc}) {
      bill_date total_quantity total_amount
      companies { name code }
    }
    dispatch_orders(where: {status: {_eq: "active"}}, order_by: {dispatch_date: desc}) {
      dispatch_date total_quantity total_amount
      companies { name code }
    }
  }
`

// ─── Admin Mutations (already defined above, listed here for clarity) ────────
// CREATE_COMPANY_MUTATION, CREATE_WAREHOUSE_MUTATION, CREATE_SUPPLIER_MUTATION,
// CREATE_CUSTOMER_MUTATION, CREATE_MATERIAL_TYPE_MUTATION,
// CREATE_MATERIAL_SIZE_MUTATION, CREATE_USER_PROFILE_MUTATION
// CREATE_PURCHASE_BILL_MUTATION

// ─── Stock Statement ─────────────────────────────────────────────────────────

// Opening and period share the same field set — both are needed to compute
// Warehouse/Vendor stock "as on To Date" (opening balance + period
// movements), not a separate all-time "live" query. See stock-statement's
// closingWarehouse/closingVendor calc: a historical report must be
// reproducible for any past To Date, so nothing here can depend on "now".
// No row limit on either: the closing balances are sums over every row, so a
// cap silently drops the newest movements once a range outgrows it (the old
// limit of 5000 cut FY 2024-25 off at 06-Mar-2025, 5577 rows).
export const STOCK_STATEMENT_QUERY = `
  query GetStockStatement(
    $opening_where: stock_ledger_bool_exp = {},
    $period_where: stock_ledger_bool_exp = {}
  ) {
    opening: stock_ledger(where: $opening_where, order_by: [{entry_date: asc}, {created_at: asc}]) {
      id entry_type quantity entry_date created_at
      material_type_id material_size_id size_label warehouse_id company_id
      reference_type reference_id reference_number notes
      purchase_line_id sub_purchase_line_id created_by
      material_types { description unit }
      material_sizes { size_label }
      warehouses { name }
      companies { name }
    }
    period: stock_ledger(where: $period_where, order_by: [{entry_date: asc}, {created_at: asc}]) {
      id entry_type quantity entry_date created_at
      material_type_id material_size_id size_label warehouse_id company_id
      reference_type reference_id reference_number notes
      purchase_line_id sub_purchase_line_id created_by
      material_types { description unit }
      material_sizes { size_label }
      warehouses { name }
      companies { name }
    }
  }
`

export const CHECK_PURCHASE_LINE_USAGE_QUERY = `
  query CheckPurchaseLineUsage($line_ids: [String!]!) {
    dispatch_items(where: {
      purchase_line_id: { _in: $line_ids }
      dispatch_order: { status: { _neq: "cancelled" } }
    }) { purchase_line_id }
    job_work_items(where: {
      purchase_line_id: { _in: $line_ids }
      job_work_order: { status: { _neq: "cancelled" } }
    }) { purchase_line_id }
  }
`

// ─── Purchase Cancellations ──────────────────────────────────────────────────

export const PURCHASE_CANCELLATIONS_QUERY = `
  query GetPurchaseCancellations {
    purchase_cancellations(order_by: {purged_at: desc}) {
      id bill_number bill_date
      company_name warehouse_name supplier_name
      total_quantity total_amount
      cancelled_at cancelled_notes purged_at
      original_created_at original_created_by original_updated_at original_updated_by
    }
  }
`

export const PURCHASE_CANCELLATION_BY_ID_QUERY = `
  query GetPurchaseCancellation($id: uuid!) {
    purchase_cancellations_by_pk(id: $id) {
      id bill_number bill_date notes
      company_name warehouse_name supplier_name
      total_quantity total_amount
      cancelled_at cancelled_notes purged_at
      original_created_at original_created_by original_updated_at original_updated_by
      purchase_cancellation_items(order_by: {id: asc}) {
        id purchase_line_id item_master_id item_name material_type_name size_label
        quantity rate amount notes
        taxable_value cgst_rate cgst_amount sgst_rate sgst_amount
        tds_rate tds_amount total_with_tax
      }
    }
  }
`

// ─── Billing Report ──────────────────────────────────────────────────────────

export const BILLING_REPORT_QUERY = `
  query GetBillingReport($where: purchase_bills_bool_exp = {}) {
    purchase_bills(where: $where, order_by: {bill_date: asc}) {
      id bill_number bill_date total_quantity total_amount notes
      companies { name code }
      warehouses { name }
      suppliers { name }
      purchase_bill_items {
        quantity rate amount size_label unit item_master_id
        material_types { description unit }
        material_sizes { size_label }
      }
    }
  }
`

// ─── Transfers Report ─────────────────────────────────────────────────────────

export const TRANSFERS_REPORT_QUERY = `
  query GetTransfersReport($where: transfers_bool_exp = {}) {
    transfers(where: $where, order_by: {transfer_date: asc}) {
      id transfer_date status notes
      companies_from { name code }
      companies_to { name code }
      warehouses_from { name }
      warehouses_to { name }
      transfer_items {
        quantity size_label item_master_id
        material_types { description }
        material_sizes { size_label }
      }
    }
  }
`

// ─── Dispatch Report ─────────────────────────────────────────────────────────

export const DISPATCH_REPORT_QUERY = `
  query GetDispatchReport($where: dispatch_orders_bool_exp = {}) {
    dispatch_orders(where: $where, order_by: {dispatch_date: asc}) {
      id dispatch_date vehicle_number driver_name invoice_number notes sale_ref_id
      companies { name code }
      warehouses { name }
      customers { name }
      dispatch_items {
        quantity rate amount size_label item_master_id
        material_types { description }
        material_sizes { size_label }
      }
    }
  }
`

// ─── Job Work Report ─────────────────────────────────────────────────────────

export const JOB_WORK_REPORT_QUERY = `
  query GetJobWorkReport($where: job_work_orders_bool_exp = {}) {
    job_work_orders(where: $where, order_by: {dispatch_date: asc}) {
      id reference_number dispatch_date expected_return_date actual_return_date status completion_via notes vendor_id
      companies { name code }
      warehouses { name }
      suppliers { name }
      job_work_items {
        quantity_sent quantity_received quantity_transferred_out size_label purchase_line_id item_master_id
        material_types { description unit }
        material_sizes { size_label }
      }
    }
  }
`

// ─── Movements Report ────────────────────────────────────────────────────────

export const MOVEMENTS_REPORT_QUERY = `
  query GetMovementsReport($where: stock_ledger_bool_exp = {}) {
    stock_ledger(where: $where, order_by: [{entry_date: asc}, {created_at: asc}]) {
      id entry_type quantity entry_date reference_number reference_type reference_id purchase_line_id sub_purchase_line_id size_label notes
      material_type_id material_size_id warehouse_id
      companies { name code }
      warehouses { name }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

// ─── Item Stock Ledger Report ────────────────────────────────────────────────

// entries order_by uses quantity: desc as a tie-break so inflows sort before
// outflows/cancellations on the same entry_date — created_at alone reflects
// data-entry order, which for migrated/backfilled rows can put a cancellation
// before the very entry it reverses, making the running Balance column dip
// misleadingly negative for a moment before recovering.
export const ITEM_STOCK_LEDGER_QUERY = `
  query GetItemStockLedger(
    $opening_where: stock_ledger_bool_exp = {},
    $period_where: stock_ledger_bool_exp = {}
  ) {
    opening_agg: stock_ledger_aggregate(where: $opening_where) {
      aggregate { sum { quantity } }
    }
    entries: stock_ledger(where: $period_where, order_by: [{entry_date: asc}, {quantity: desc}, {created_at: asc}], limit: 5000) {
      id entry_type quantity entry_date created_at reference_number reference_type reference_id purchase_line_id sub_purchase_line_id size_label notes
      companies { name code }
      warehouses { name }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

// Looks up the vendor for a batch of job_work_orders ids — used by the Item
// Stock Ledger report to show which vendor each JOB_WORK_* row belongs to.
export const JOB_WORK_ORDERS_VENDOR_LOOKUP_QUERY = `
  query GetJobWorkOrdersVendorLookup($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id
      vendor_id
      suppliers { name }
    }
  }
`

// Creator/editor audit fields for a batch of source-document ids, one query
// per reference_type table — used by the Item Stock Ledger report's
// Created By/On and Modified On columns. transfers has no updated_by column
// (migration 135 only added it to purchase_bills/dispatch_orders/
// job_work_orders), so that lookup omits it.
export const JOB_WORK_ORDERS_AUDIT_LOOKUP_QUERY = `
  query GetJobWorkOrdersAuditLookup($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id created_by created_at updated_by updated_at
    }
  }
`
export const PURCHASE_BILLS_AUDIT_LOOKUP_QUERY = `
  query GetPurchaseBillsAuditLookup($ids: [uuid!]!) {
    purchase_bills(where: {id: {_in: $ids}}) {
      id created_by created_at updated_by updated_at
    }
  }
`
export const DISPATCH_ORDERS_AUDIT_LOOKUP_QUERY = `
  query GetDispatchOrdersAuditLookup($ids: [uuid!]!) {
    dispatch_orders(where: {id: {_in: $ids}}) {
      id created_by created_at updated_by updated_at
    }
  }
`
export const TRANSFERS_AUDIT_LOOKUP_QUERY = `
  query GetTransfersAuditLookup($ids: [uuid!]!) {
    transfers(where: {id: {_in: $ids}}) {
      id created_by created_at updated_at
    }
  }
`

export const SALE_RETURNS_AUDIT_LOOKUP_QUERY = `
  query GetSaleReturnsAuditLookup($ids: [uuid!]!) {
    sale_returns(where: {id: {_in: $ids}}) {
      id created_by created_at cancelled_by cancelled_at
    }
  }
`

// Names for a batch of user ids — turns created_by / updated_by into a
// person's name on listings and the record preview.
export const USER_NAMES_BY_IDS_QUERY = `
  query GetUserNamesByIds($ids: [uuid!]!) {
    user_profiles(where: {id: {_in: $ids}}) {
      id full_name email
    }
  }
`

// Looks up the customer for a batch of dispatch_orders ids — used by the
// Stock Statement's Transaction Details extract to show which customer a
// SALE_OUT/SALE_CANCEL row belongs to.
export const DISPATCH_ORDERS_CUSTOMER_LOOKUP_QUERY = `
  query GetDispatchOrdersCustomerLookup($ids: [uuid!]!) {
    dispatch_orders(where: {id: {_in: $ids}}) {
      id
      customers { name }
    }
  }
`

// SALE_RETURN_IN rows reference sale_returns.id, which carries the customer.
export const SALE_RETURNS_CUSTOMER_LOOKUP_QUERY = `
  query GetSaleReturnsCustomerLookup($ids: [uuid!]!) {
    sale_returns(where: {id: {_in: $ids}}) {
      id return_number status dispatch_order_id invoice_number
      customers { name }
    }
  }
`

// Looks up the from/to warehouse for a batch of transfers ids — used by the
// Stock Statement's Transaction Details extract to show Source/Destination
// Warehouse on TRANSFER_OUT/TRANSFER_IN rows.
export const TRANSFERS_WAREHOUSE_LOOKUP_QUERY = `
  query GetTransfersWarehouseLookup($ids: [uuid!]!) {
    transfers(where: {id: {_in: $ids}}) {
      id
      warehouses_from { name }
      warehouses_to { name }
    }
  }
`

export const ITEM_STOCK_AT_VENDORS_QUERY = `
  query GetItemStockAtVendors($where: v_stock_at_vendors_bool_exp = {}) {
    v_stock_at_vendors(where: $where, order_by: {vendor_name: asc}) {
      vendor_id
      vendor_name
      material_type_id
      size_label
      pending_quantity
      unit
    }
  }
`

// Canonical, ledger-derived per-vendor "currently at vendor" balance (see
// vw_current_vendor_stock, migrations 087/090) — used instead of
// v_stock_at_vendors by the Item Stock Ledger report so its "At Vendor (Job
// Work)" summary always agrees with the same page's own running Balance at
// Vendor column, both computed from stock_ledger. v_stock_at_vendors is
// derived independently from job_work_items and can drift from the ledger
// (see REC-018); it's kept for the other pages that still read it.
export const CURRENT_VENDOR_STOCK_QUERY = `
  query GetCurrentVendorStock($where: vw_current_vendor_stock_bool_exp = {}) {
    vw_current_vendor_stock(where: $where) {
      vendor_id
      material_type_id
      material_size_id
      current_vendor_stock
    }
  }
`

export const SUPPLIER_NAMES_BY_IDS_QUERY = `
  query GetSupplierNamesByIds($ids: [uuid!]!) {
    suppliers(where: {id: {_in: $ids}}) {
      id
      name
    }
  }
`

// ─── Purchase Line Movements Report ─────────────────────────────────────────

export const PURCHASE_LINE_LEDGER_QUERY = `
  query GetPurchaseLineLedger($purchase_line_id: String!) {
    entries: stock_ledger(
      where: { purchase_line_id: { _eq: $purchase_line_id } }
      order_by: [{entry_date: asc}, {created_at: asc}]
      limit: 1000
    ) {
      id entry_type quantity entry_date created_at reference_number reference_type reference_id sub_purchase_line_id size_label notes material_type_id material_size_id
      companies { name code }
      warehouses { name }
      material_types { description unit }
      material_sizes { size_label }
    }
  }
`

// ─── Tax Rates (Control Database) ────────────────────────────────────────────

export const TAX_RATES_QUERY = `
  query GetTaxRates {
    tax_rates(order_by: {name: asc}) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to is_active created_at updated_at
    }
  }
`

export const ACTIVE_TAX_RATES_QUERY = `
  query GetActiveTaxRates {
    tax_rates(where: {is_active: {_eq: true}}, order_by: {name: asc}) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to
    }
  }
`

export const ACTIVE_PURCHASE_TAX_RATES_QUERY = `
  query GetActivePurchaseTaxRates {
    tax_rates(
      where: {is_active: {_eq: true}, applicable_to: {_in: ["BOTH","PURCHASE"]}}
      order_by: {name: asc}
    ) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to
    }
  }
`

export const ACTIVE_SALES_TAX_RATES_QUERY = `
  query GetActiveSalesTaxRates {
    tax_rates(
      where: {is_active: {_eq: true}, applicable_to: {_in: ["BOTH","SALES"]}}
      order_by: {name: asc}
    ) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to
    }
  }
`

export const CREATE_TAX_RATE_MUTATION = `
  mutation CreateTaxRate(
    $name: String!, $cgst_rate: numeric!, $sgst_rate: numeric!,
    $tds_rate: numeric!, $tcs_rate: numeric!, $applicable_to: String!
  ) {
    insert_tax_rates_one(object: {
      name: $name, cgst_rate: $cgst_rate, sgst_rate: $sgst_rate,
      tds_rate: $tds_rate, tcs_rate: $tcs_rate, applicable_to: $applicable_to
    }) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to is_active
    }
  }
`

export const UPDATE_TAX_RATE_MUTATION = `
  mutation UpdateTaxRate(
    $id: uuid!, $name: String!, $cgst_rate: numeric!, $sgst_rate: numeric!,
    $tds_rate: numeric!, $tcs_rate: numeric!, $applicable_to: String!, $is_active: Boolean!
  ) {
    update_tax_rates_by_pk(
      pk_columns: {id: $id}
      _set: {
        name: $name, cgst_rate: $cgst_rate, sgst_rate: $sgst_rate,
        tds_rate: $tds_rate, tcs_rate: $tcs_rate,
        applicable_to: $applicable_to, is_active: $is_active
      }
    ) {
      id name cgst_rate sgst_rate tds_rate tcs_rate applicable_to is_active
    }
  }
`

// ─── Custom Roles & Permissions ──────────────────────────────────────────────

export const CUSTOM_ROLES_QUERY = `
  query GetCustomRoles {
    custom_roles(order_by: {created_at: desc}) {
      id
      role_name
      role_code
      description
      is_active
      created_at
    }
  }
`

export const ROLE_PERMISSIONS_QUERY = `
  query GetRolePermissions($role_id: uuid!) {
    role_permissions(where: {role_id: {_eq: $role_id}}) {
      id
      screen_code
      can_read
      can_write
    }
  }
`

export const CREATE_CUSTOM_ROLE_MUTATION = `
  mutation CreateCustomRole($role_name: String!, $role_code: String!, $description: String) {
    insert_custom_roles_one(object: {
      role_name: $role_name
      role_code: $role_code
      description: $description
    }) {
      id
      role_name
      role_code
    }
  }
`

export const INSERT_ROLE_PERMISSIONS_MUTATION = `
  mutation InsertRolePermissions($objects: [role_permissions_insert_input!]!) {
    insert_role_permissions(objects: $objects) {
      affected_rows
    }
  }
`

export const UPSERT_ROLE_PERMISSIONS_MUTATION = `
  mutation UpsertRolePermissions($objects: [role_permissions_insert_input!]!) {
    insert_role_permissions(
      objects: $objects
      on_conflict: {
        constraint: role_permissions_role_id_screen_code_key
        update_columns: [can_read, can_write]
      }
    ) {
      affected_rows
    }
  }
`

// ─── Dispatch Cancellations ──────────────────────────────────────────────────

export const DISPATCH_CANCELLATIONS_QUERY = `
  query GetDispatchCancellations {
    dispatch_cancellations(order_by: {purged_at: desc}) {
      id invoice_number dispatch_date
      company_name warehouse_name customer_name
      total_quantity total_amount
      cancelled_at cancelled_notes purged_at
      original_created_at original_created_by original_updated_at original_updated_by
    }
  }
`

export const DISPATCH_CANCELLATION_BY_ID_QUERY = `
  query GetDispatchCancellation($id: uuid!) {
    dispatch_cancellations_by_pk(id: $id) {
      id invoice_number dispatch_date notes
      company_name warehouse_name customer_name
      vehicle_number sale_ref_id
      total_quantity total_amount
      cancelled_at cancelled_notes purged_at
      original_created_at original_created_by original_updated_at original_updated_by
      dispatch_cancellation_items(order_by: {id: asc}) {
        id sale_line_id item_master_id item_name material_type_name size_label
        quantity rate amount notes
      }
    }
  }
`

// ─── Job Work Cancellations ──────────────────────────────────────────────────

export const JOB_WORK_CANCELLATIONS_QUERY = `
  query GetJobWorkCancellations {
    job_work_cancellations(order_by: {cancelled_at: desc}) {
      original_created_at original_created_by original_updated_at original_updated_by
      id reference_number dispatch_date
      company_name warehouse_name vendor_name vendor_id
      status cancelled_at cancelled_notes cancelled_by_id
    }
  }
`

export const JOB_WORK_CANCELLATION_BY_ID_QUERY = `
  query GetJobWorkCancellation($id: uuid!) {
    job_work_cancellations_by_pk(id: $id) {
      id reference_number dispatch_date expected_return_date actual_return_date
      company_name warehouse_name vendor_name vendor_id
      work_description notes status
      cancelled_at cancelled_notes cancelled_by_id
      original_created_at original_created_by original_updated_at original_updated_by
      job_work_cancellation_items(order_by: {id: asc}) {
        id item_master_id item_name material_type_name size_label
        quantity_sent quantity_received unit
        purchase_line_id job_line_id
      }
      job_work_cancellation_output_items(order_by: {id: asc}) {
        id item_master_id item_name material_type_name size_label
        quantity unit source_job_line_id notes
      }
    }
  }
`

// ─── Job Work Transfer Cancellations (deleted vendor transfers) ────────────

export const JOB_WORK_TRANSFER_CANCELLATIONS_QUERY = `
  query GetJobWorkTransferCancellations {
    job_work_transfer_cancellations(order_by: {cancelled_at: desc}) {
      id transfer_number transfer_date
      from_reference_number from_vendor_name from_vendor_id from_job_work_order_id
      to_reference_number to_vendor_name to_vendor_id
      reason cancelled_at cancelled_notes
      job_work_cancellation_id
    }
  }
`

export const JOB_WORK_TRANSFER_CANCELLATION_BY_ID_QUERY = `
  query GetJobWorkTransferCancellation($id: uuid!) {
    job_work_transfer_cancellations_by_pk(id: $id) {
      id transfer_number transfer_date
      from_reference_number from_vendor_name from_vendor_id from_job_work_order_id
      to_reference_number to_vendor_name to_vendor_id
      reason notes cancelled_at cancelled_notes
      job_work_cancellation_id
      job_work_transfer_cancellation_items(order_by: {id: asc}) {
        id item_master_id item_name material_type_name size_label
        quantity_transferred unit purchase_line_id
      }
    }
  }
`

// Batch rate lookup for stock_ledger rows — the ledger itself carries no
// price, so exports that need a Rate column resolve it back to the
// originating purchase line's billed rate.
export const PURCHASE_LINE_RATES_QUERY = `
  query GetPurchaseLineRates($line_ids: [String!]!) {
    purchase_bill_items(where: {purchase_line_id: {_in: $line_ids}}) {
      purchase_line_id
      rate
    }
  }
`

// All billed purchase lines (rate + quantity + amount) per material_type +
// size, up to a given date — used by Stock Statement to value closing stock
// at the quantity-weighted average purchase rate across every matching bill.
export const AVERAGE_PURCHASE_RATES_QUERY = `
  query GetAveragePurchaseRates($where: purchase_bill_items_bool_exp!) {
    purchase_bill_items(where: $where) {
      material_type_id
      material_size_id
      quantity
      rate
      amount
    }
  }
`

// ─── AI Copilot Conversations ────────────────────────────────────────────────
// $owner_id on every op below is declared but never supplied by the client —
// /api/graphql force-overwrites it with the caller's session id before
// forwarding, so these are safe to expose without any other server-side check.

export const GET_MY_AI_CONVERSATIONS_QUERY = `
  query GetMyAiConversations($owner_id: uuid) {
    ai_conversations(
      where: {created_by: {_eq: $owner_id}, ai_messages: {id: {_is_null: false}}}
      order_by: {updated_at: desc}
    ) {
      id title created_at updated_at
    }
  }
`

export const GET_AI_CONVERSATION_MESSAGES_QUERY = `
  query GetAiConversationMessages($conversation_id: uuid!, $owner_id: uuid) {
    ai_messages(
      where: {conversation_id: {_eq: $conversation_id}, ai_conversations: {created_by: {_eq: $owner_id}}}
      order_by: {created_at: asc}
    ) {
      id role content ledger created_at
    }
  }
`

export const RENAME_AI_CONVERSATION_MUTATION = `
  mutation RenameAiConversation($id: uuid!, $title: String!, $updated_at: timestamptz!, $owner_id: uuid) {
    update_ai_conversations(
      where: {id: {_eq: $id}, created_by: {_eq: $owner_id}}
      _set: {title: $title, updated_at: $updated_at}
    ) {
      affected_rows
      returning { id title updated_at }
    }
  }
`

export const DELETE_AI_CONVERSATION_MUTATION = `
  mutation DeleteAiConversation($id: uuid!, $owner_id: uuid) {
    delete_ai_conversations(where: {id: {_eq: $id}, created_by: {_eq: $owner_id}}) {
      affected_rows
    }
  }
`

// ── Day-Wise Item Ledger report ─────────────────────────────────────────
// stock_ledger is the report's spine: one output row per ledger row, with
// financial/party detail attached from the lookups below rather than joined
// row-to-row (a ledger-to-dispatch_items join multiplies 3 groups in
// production). See src/lib/dayWiseItemLedger.ts for the attach logic.

export const DAY_WISE_ITEM_LEDGER_QUERY = `
  query GetDayWiseItemLedger($where: stock_ledger_bool_exp = {}, $limit: Int!) {
    stock_ledger(
      where: $where
      order_by: [{entry_date: asc}, {created_at: asc}]
      limit: $limit
    ) {
      id entry_type quantity entry_date created_at created_by
      reference_type reference_id reference_number
      purchase_line_id sub_purchase_line_id size_label notes
      company_id warehouse_id material_type_id material_size_id
      companies { name code }
      warehouses { name }
      material_types { description unit code }
      material_sizes { size_label }
    }
  }
`

// Row count for the current filter, so the report can tell the user when
// the detail query hit its cap instead of silently truncating.
export const DAY_WISE_ITEM_LEDGER_COUNT_QUERY = `
  query GetDayWiseItemLedgerCount($where: stock_ledger_bool_exp = {}) {
    stock_ledger_aggregate(where: $where) { aggregate { count } }
  }
`

// purchase_line_id is UNIQUE in purchase_bill_items (verified: zero
// duplicates), so this is a safe 1:1 attach for PURCHASE_IN/PURCHASE_CANCEL
// and the valuation-rate source for job work and transfer rows, which carry
// the same purchase_line_id but have no price of their own.
export const DAY_WISE_LEDGER_PURCHASE_LINES_QUERY = `
  query GetDayWiseLedgerPurchaseLines($line_ids: [String!]!) {
    purchase_bill_items(where: {purchase_line_id: {_in: $line_ids}}) {
      purchase_line_id item_master_id item_name
      quantity received_quantity rate amount
      taxable_value cgst_rate cgst_amount sgst_rate sgst_amount total_with_tax
      bill_id
      purchase_bills {
        id bill_number bill_date status
        suppliers { name }
      }
      item_master { item_code item_name unit }
    }
  }
`

// Sales financials are attached per dispatch order, then bucketed by
// (material_type, material_size) in application code so the three known
// ambiguous line groups sum instead of multiplying the ledger row.
export const DAY_WISE_LEDGER_DISPATCH_ITEMS_QUERY = `
  query GetDayWiseLedgerDispatchItems($order_ids: [uuid!]!) {
    dispatch_items(where: {dispatch_order_id: {_in: $order_ids}}) {
      dispatch_order_id material_type_id material_size_id size_label
      item_master_id item_name purchase_line_id
      quantity rate amount
      taxable_value cgst_rate cgst_amount sgst_rate sgst_amount total_with_tax
      item_master { item_code item_name unit }
    }
  }
`

export const DAY_WISE_LEDGER_DISPATCH_ORDERS_QUERY = `
  query GetDayWiseLedgerDispatchOrders($ids: [uuid!]!) {
    dispatch_orders(where: {id: {_in: $ids}}) {
      id invoice_number sale_ref_id dispatch_date status is_vendor_direct
      customers { name }
      companies { name }
      warehouses { name }
    }
  }
`

// Job work rows: the order supplies the job worker, status and reference.
// job_work_items carries no price, so job work valuation comes from the
// purchase-line rate map above.
export const DAY_WISE_LEDGER_JOB_WORK_ORDERS_QUERY = `
  query GetDayWiseLedgerJobWorkOrders($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id reference_number dispatch_date status vendor_id
      suppliers { name }
      companies { name }
      warehouses { name }
      job_work_items {
        id is_transfer_line source_job_work_item_id
        material_type_id material_size_id item_master_id
      }
    }
  }
`

// Resolves the SOURCE vendor of a job work transfer: the destination order
// links back through job_work_items.source_job_work_item_id.
export const DAY_WISE_LEDGER_JOB_WORK_SOURCE_VENDOR_QUERY = `
  query GetDayWiseLedgerJobWorkSourceVendor($item_ids: [uuid!]!) {
    job_work_items(where: {id: {_in: $item_ids}}) {
      id
      job_work_orders { id reference_number suppliers { name } }
    }
  }
`

export const DAY_WISE_LEDGER_TRANSFERS_QUERY = `
  query GetDayWiseLedgerTransfers($ids: [uuid!]!) {
    transfers(where: {id: {_in: $ids}}) {
      id reference_number transfer_date status
      from_company: companies_from { name }
      to_company: companies_to { name }
      from_warehouse: warehouses_from { name }
      to_warehouse: warehouses_to { name }
    }
  }
`

// Fallback item resolution for ledger rows with no purchase line: 52
// (material_type, material_size) pairs map to more than one item_master, so
// the caller picks deterministically and flags the ambiguity.
export const DAY_WISE_LEDGER_ITEM_MASTER_QUERY = `
  query GetDayWiseLedgerItemMaster {
    item_master(where: {is_active: {_eq: true}}, order_by: {item_code: asc}) {
      id item_code item_name unit material_type_id material_size_id size_label
    }
  }
`

// Earliest / latest entry_date in the ledger — anchors the Day-Wise Item
// Ledger's default window and populates its Year dropdown.
export const STOCK_LEDGER_DATE_BOUNDS_QUERY = `
  query GetStockLedgerDateBounds {
    stock_ledger_aggregate { aggregate { max { entry_date } min { entry_date } } }
  }
`

// Supplier / job-worker names for a batch of purchase bills and job work
// orders — the counterpart to DISPATCH_ORDERS_CUSTOMER_LOOKUP_QUERY, used by
// the Daywise Stock Statement to fill its single Customer/Vendor/Supplier
// column from stock_ledger.reference_id.
export const PURCHASE_BILLS_SUPPLIER_LOOKUP_QUERY = `
  query GetPurchaseBillsSupplierLookup($ids: [uuid!]!) {
    purchase_bills(where: {id: {_in: $ids}}) {
      id
      suppliers { name }
    }
  }
`

export const JOB_WORK_ORDERS_VENDOR_NAME_LOOKUP_QUERY = `
  query GetJobWorkOrdersVendorNameLookup($ids: [uuid!]!) {
    job_work_orders(where: {id: {_in: $ids}}) {
      id
      vendor_id
      suppliers { name }
    }
  }
`
