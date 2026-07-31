export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getAccessToken = () => {
  return localStorage.getItem("accessToken");
};
const putAccessToken = (accessToken) => {
  return localStorage.setItem("accessToken", accessToken);
};

const authorizedFetch = async (url, options = {}, onRefresh) => {
  const token = getAccessToken();
  options.headers = {
    ...options.headers,
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
  let response = await fetch(url, options);
  // saat access token kadaluarsa
  if (response.status === 401) {
    const newAccessToken = onRefresh ? await onRefresh() : null;
    if (newAccessToken) {
      options.headers.Authorization = `Bearer ${newAccessToken}`;
      return await fetch(url, options);
    }
  }
  return response;
};

// Authentications
const login = async ({ username, password }) => {
  const response = await fetch(`${BASE_URL}/authentications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      password,
    }),
  });
  const responseJson = await response.json();
  if (responseJson.status === "success") {
    return {
      error: false,
      data: responseJson.data, // data dikirim ke AuthProvider
    };
  }
  alert(responseJson.message);
  return { error: true, data: null };
};
const register = async ({ username, password, role_id }) => {
  const response = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      password,
      role_id,
    }),
  });
  const responseJson = await response.json();
  if (responseJson.status !== "success") {
    alert(responseJson.message);
    return { error: true };
  }
  return { error: false };
};

// POST: tambah data
const postAPI = async (endpoint, payload, onRefresh) => {
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    onRefresh,
  );
  if (!response.ok) {
    const responseJson = await response.json();
    throw new Error(responseJson.message || "Gagal menyimpan data");
  }
  return await response.json();
};

const postUser = (payload, onRefresh) => postAPI("/users", payload, onRefresh);
const postProduct = (payload, onRefresh) =>
  postAPI("/products", payload, onRefresh);
const postBrand = (payload, onRefresh) =>
  postAPI("/brands", payload, onRefresh);
const postCategory = (payload, onRefresh) =>
  postAPI("/categories", payload, onRefresh);
const postUnit = (payload, onRefresh) => postAPI("/units", payload, onRefresh);
const postLocation = (payload, onRefresh) =>
  postAPI("/locations", payload, onRefresh);
const postCustomer = (payload, onRefresh) =>
  postAPI("/customers", payload, onRefresh);
const postSupplier = (payload, onRefresh) =>
  postAPI("/suppliers", payload, onRefresh);
const postInfoRecord = (payload, onRefresh) =>
  postAPI("/material-info-records", payload, onRefresh);
const postUnitConversion = (product_id, payload, onRefresh) =>
  postAPI(`/products/${product_id}/conversions`, payload, onRefresh);

const postPurchaseOrder = (payload, onRefresh) =>
  postAPI("/purchase-orders", payload, onRefresh);
const postInvoiceVerification = (payload, onRefresh) =>
  postAPI("/invoice-verification", payload, onRefresh);
const postPurchaseRequisition = (payload, onRefresh) =>
  postAPI("/purchase-requisitions", payload, onRefresh);
const postDeliveryOrder = (payload, onRefresh) =>
  postAPI("/delivery-orders", payload, onRefresh);
const postStockTransfer = (payload, onRefresh) =>
  postAPI("/stock-transfer", payload, onRefresh);
const postGoodsReceipt = (payload, onRefresh) =>
  postAPI("/goods-receipts", payload, onRefresh);
const postStockAdjustment = (payload, onRefresh) =>
  postAPI("/stock-adjustments", payload, onRefresh);
const postSalesOrder = (payload, onRefresh) =>
  postAPI("/sales-orders", payload, onRefresh);

// GET: menampilkan data
const getAPI = async (endpoint, onRefresh, params = {}) => {
  const query = new URLSearchParams(params).toString();
  const url = query
    ? `${BASE_URL}${endpoint}?${query}`
    : `${BASE_URL}${endpoint}`;
  const response = await authorizedFetch(url, {}, onRefresh);
  if (!response.ok) {
    throw new Error(`Gagal mendapatkan data ${endpoint}`);
  }
  return await response.json();
};

// master data dengan pencarian q
const getUsers = (params, onRefresh) =>
  getAPI("/users", onRefresh, params || {});
const getProducts = (params, onRefresh) =>
  getAPI("/products", onRefresh, params || {});
const getBrands = (params, onRefresh) =>
  getAPI("/brands", onRefresh, params || {});
const getCategories = (params, onRefresh) =>
  getAPI("/categories", onRefresh, params || {});
const getUnits = (params, onRefresh) =>
  getAPI("/units", onRefresh, params || {});
const getLocations = (params, onRefresh) =>
  getAPI("/locations", onRefresh, params || {});
const getCustomers = (params, onRefresh) =>
  getAPI("/customers", onRefresh, params || {});
const getSuppliers = (params, onRefresh) =>
  getAPI("/suppliers", onRefresh, params || {});
const getInfoRecords = (params, onRefresh) =>
  getAPI("/material-info-records", onRefresh, params || {});
const getUnitConversion = (id, onRefresh) =>
  getAPI(`/products/${id}/conversions`, onRefresh);

const getPurchaseOrders = (params, onRefresh) =>
  getAPI("/purchase-orders", onRefresh, params || {}).then(
    (response) => response.data.purchaseOrders,
  );
const getInvoiceVerification = (params, onRefresh) =>
  getAPI("/invoice-verification", onRefresh, params).then(
    (response) => response.data.invoiceVerifications,
  );
const getPurchaseRequisitions = (params, onRefresh) =>
  getAPI("/purchase-requisitions", onRefresh, params);
const getDeliveryOrder = (params, onRefresh) =>
  getAPI("/delivery-orders", onRefresh, params || {}).then(
    (response) => response.data.deliveryOrders,
  );
const getAvailableBatches = (product_id, currentDoId, onRefresh) =>
  getAPI(
    `/reports/stock-balance/batches/${encodeURIComponent(product_id)}`,
    onRefresh,
    { current_do_id: currentDoId || undefined },
  );
const getStockTransfer = (params, onRefresh) =>
  getAPI("/stock-transfer", onRefresh, params).then(
    (response) => response.data.stockTransfers,
  );
const getGoodsReceipt = async (params, onRefresh) => {
  const result = await getAPI("/goods-receipts", onRefresh, params);
  return result.data.goodsReceipts;
};
const getStockAdjustment = async (params, onRefresh) => {
  const result = await getAPI("/stock-adjustments", onRefresh, params);
  return result.data.stockAdjustments;
};
const getSalesOrder = (params, onRefresh) =>
  getAPI("/sales-orders", onRefresh, params);

// GET : menampilkan data spesifik
const getAPIById = async (endpoint, id, onRefresh) => {
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}/${encodeURIComponent(id)}`,
    {},
    onRefresh,
  );
  if (!response.ok) {
    throw new Error("Data tidak ditemukan");
  }
  return await response.json();
};

const getUserById = (id, onRefresh) => getAPIById("/users", id, onRefresh);
const getProductById = (product_id, onRefresh) =>
  getAPIById("/products", product_id, onRefresh);
const getSupplierById = (id, onRefresh) =>
  getAPIById("/suppliers", id, onRefresh);
const getCustomerById = (id, onRefresh) =>
  getAPIById("/customers", id, onRefresh);
const getBrandById = (id, onRefresh) => getAPIById("/brands", id, onRefresh);
const getCategoryById = (id, onRefresh) =>
  getAPIById("/categories", id, onRefresh);
const getUnitById = (id, onRefresh) => getAPIById("/units", id, onRefresh);
const getLocationById = (id, onRefresh) =>
  getAPIById("/locations", id, onRefresh);
const getInfoRecordById = (id, onRefresh) =>
  getAPIById("/material-info-records", id, onRefresh);

const getPurchaseOrderById = (id, onRefresh) =>
  getAPIById("/purchase-orders", id, onRefresh);
const getInvoiceVerificationById = (id, onRefresh) =>
  getAPIById("/invoice-verification", id, onRefresh);
const getPurchaseRequisitionById = (id, onRefresh) =>
  getAPIById("/purchase-requisitions", id, onRefresh);
const getDeliveryOrderById = (id, onRefresh) =>
  getAPIById("/delivery-orders", id, onRefresh);
const getStockTransferById = (id, onRefresh) =>
  getAPIById("/stock-transfer", id, onRefresh);
const getGoodsReceiptById = (id, onRefresh) =>
  getAPIById("/goods-receipts", id, onRefresh);
const getStockAdjustmentById = (id, onRefresh) =>
  getAPIById("/stock-adjustments", id, onRefresh);
const getSalesOrderById = (id, onRefresh) =>
  getAPIById("/sales-orders", id, onRefresh);

const getSOAvailableItemsForDO = (so_id, onRefresh) =>
  getAPIById("/delivery-orders/so-reference", so_id, onRefresh);
const getSalesOrderByCust = (cust_id, onRefresh) =>
  getAPI("/sales-orders", onRefresh, { cust_id }).then((res) => res.data.so);
const getDeliveryOrderByCust = (cust_id, onRefresh) =>
  getAPI("/delivery-orders", onRefresh, { cust_id }).then(
    (res) => res.data.deliveryOrders,
  );
const getPOItemsForGR = (po_id, onRefresh) =>
  getAPIById("/goods-receipts/po-reference", po_id, onRefresh);
const getPOsBySupplier = (supplier_id, onRefresh) =>
  getAPIById("/purchase-orders/by-supplier", supplier_id, onRefresh).then(
    (res) => res.data.purchaseOrders,
  );
const getSOsForAllocate = (product_id, onRefresh) =>
  getAPIById("/goods-receipts/so-allocate", product_id, onRefresh);
const getPRAvailableItemsForPO = (pr_id, onRefresh) =>
  getAPIById("/purchase-orders/pr-reference", pr_id, onRefresh);
const getDOItemsForST = (do_id, onRefresh) =>
  getAPIById("/stock-transfers/do-reference", do_id, onRefresh);
const getCurrentStock = (product_id, location_id, onRefresh) =>
  getAPI(
    `/stock-adjustments/current-stock/${encodeURIComponent(product_id)}/${encodeURIComponent(location_id)}`,
    onRefresh,
  );
const getGoodsReceiptsBySupplier = (supplier_id, onRefresh) =>
  getAPIById("/goods-receipts/by-supplier", supplier_id, onRefresh).then(
    (res) => res.data.goodsReceipts,
  );
const getGRItemsForIV = (gr_id, onRefresh) =>
  getAPIById("/invoice-verifications/gr-reference", gr_id, onRefresh);
const postFreight = (payload, onRefresh) =>
  postAPI("/freights", payload, onRefresh);
const getPOAvailableItemsForGR = (po_id, onRefresh) =>
  getAPIById("/goods-receipts/po-reference", po_id, onRefresh);
const getAvailableFreightsBySupplier = (supplier_id, onRefresh) =>
  getAPIById("/freights/by-supplier", supplier_id, onRefresh);
const getAvailableDOsForST = (params, onRefresh) =>
  getAPI("/stock-transfers/do-options", onRefresh, params).then(
    (response) => response.data.deliveryOrders,
  );

// PUT: mengubah data
const putAPIById = async (endpoint, id, payload, onRefresh) => {
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    onRefresh,
  );
  if (!response.ok) {
    const responseJson = await response.json();
    throw new Error(responseJson.message || "Gagal memperbarui data");
  }
  return await response.json();
};

const putProductById = (product_id, payload, onRefresh) =>
  putAPIById("/products", product_id, payload, onRefresh);
const putSupplierById = (product_id, payload, onRefresh) =>
  putAPIById("/suppliers", product_id, payload, onRefresh);
const putCustomerById = (id, payload, onRefresh) =>
  putAPIById("/customers", id, payload, onRefresh);

const putBrandById = (id, payload, onRefresh) =>
  putAPIById("/brands", id, payload, onRefresh);
const putCategoryById = (id, payload, onRefresh) =>
  putAPIById("/categories", id, payload, onRefresh);
const putUnitById = (id, payload, onRefresh) =>
  putAPIById("/units", id, payload, onRefresh);
const putLocationById = (id, payload, onRefresh) =>
  putAPIById("/locations", id, payload, onRefresh);
const putMIFById = (id, payload, onRefresh) =>
  putAPIById("/material-info-records", id, payload, onRefresh);
const putUnitConvesionById = (product_id, conversion_id, payload, onRefresh) =>
  putAPIById(
    `/products/${product_id}/conversions`,
    conversion_id,
    payload,
    onRefresh,
  );

const putPurchaseOrderById = (id, payload, onRefresh) =>
  putAPIById("/purchase-orders", id, payload, onRefresh);
const putPurchaseRequisitionById = (id, payload, onRefresh) =>
  putAPIById("/purchase-requisitions", id, payload, onRefresh);
const putDeliveryOrderById = (id, payload, onRefresh) =>
  putAPIById("/delivery-orders", id, payload, onRefresh);
const putStockTransferById = (id, payload, onRefresh) =>
  putAPIById("/stock-transfer", id, payload, onRefresh);
const putGoodsReceiptById = (id, payload, onRefresh) =>
  putAPIById("/goods-receipts", id, payload, onRefresh);
const putStockAdjustmentById = (id, payload, onRefresh) =>
  putAPIById("/stock-adjustments", id, payload, onRefresh);
const putSalesOrderById = (id, payload, onRefresh) =>
  putAPIById("/sales-orders", id, payload, onRefresh);

// PATCH: mengubah status data
const patchAPIStatus = async (endpoint, id, status, onRefresh) => {
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    onRefresh,
  );
  if (!response.ok) {
    const errorJson = await response.json();
    throw new Error(errorJson.message || "Gagal mengubah status");
  }
  return await response.json();
};

const updateUserStatus = (id, status, onRefresh) =>
  patchAPIStatus("/users", id, status, onRefresh);
const updateProductStatus = (product_id, status, onRefresh) =>
  patchAPIStatus("/products", product_id, status, onRefresh);
const updateLocationStatus = (id, status, onRefresh) =>
  patchAPIStatus("/locations", id, status, onRefresh);
const updateSupplierStatus = (id, status, onRefresh) =>
  patchAPIStatus("/suppliers", id, status, onRefresh);

const updateCustomerStatus = (id, status, onRefresh) =>
  patchAPIStatus("/customers", id, status, onRefresh);
const updateInvoiceVerificationStatus = (id, status, onRefresh) =>
  patchAPIStatus("/invoice-verification", id, status, onRefresh);
const updatePurchaseRequisitionStatus = (id, status, onRefresh) =>
  patchAPIStatus("/purchase-requisitions", id, status, onRefresh);
const updateSalesOrderStatus = (id, status, onRefresh) =>
  patchAPIStatus("/sales-orders", id, status, onRefresh);
const cancelPurchaseOrderById = (id, onRefresh) =>
  patchAPIStatus("/purchase-orders", id, "Canceled", onRefresh);

const patchAPI = async (endpoint, payload, onRefresh) => {
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    onRefresh,
  );
  if (!response.ok) {
    const responseJson = await response.json();
    throw new Error(responseJson.message || "Gagal memperbarui data");
  }
  return await response.json();
};

const updateUserPassword = (id, payload, onRefresh) =>
  patchAPI(`/users/${id}/password`, payload, onRefresh);

const deleteAPIById = async (endpoint, id, onRefresh, deleted_by) => {
  const query = deleted_by
    ? `?deleted_by=${encodeURIComponent(deleted_by)}`
    : "";
  const response = await authorizedFetch(
    `${BASE_URL}${endpoint}/${encodeURIComponent(id)}${query}`,
    {
      method: "DELETE",
    },
    onRefresh,
  );
  if (!response.ok) {
    try {
      // ambil pesan error spesifik yang dikirim oleh backend
      const errorMessage = await response.json();
      throw new Error(
        errorMessage.message || "Gagal menghapus data karena masalah relasi",
      );
    } catch (error) {
      throw new Error(error.message || "Gagal menghapus data", {
        cause: error,
      });
    }
  }
  return { success: true, message: "Data deleted successfully" };
};
const deletePurchaseOrderById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/purchase-orders", id, onRefresh, deleted_by);
const deleteInvoiceVerificationById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/invoice-verification", id, onRefresh, deleted_by);
const deletePurchaseRequisitionById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/purchase-requisitions", id, onRefresh, deleted_by);
const deleteDeliveryOrderById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/delivery-orders", id, onRefresh, deleted_by);
const deleteStockTransferById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/stock-transfer", id, onRefresh, deleted_by);
const deleteGoodsReceiptById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/goods-receipts", id, onRefresh, deleted_by);
const deleteStockAdjustmentById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/stock-adjustments", id, onRefresh, deleted_by);
const deleteSalesOrderById = (id, onRefresh, deleted_by) =>
  deleteAPIById("/sales-orders", id, onRefresh, deleted_by);
const deleteUnitConversionById = (
  product_id,
  conversion_id,
  onRefresh,
  deleted_by,
) =>
  deleteAPIById(
    `/products/${product_id}/conversions`,
    conversion_id,
    onRefresh,
    deleted_by,
  );

// Laporan
const getPurchasingReport = (params, onRefresh) =>
  getAPI("/reports/purchasing", onRefresh, params || {});
const getFreightReport = (params, onRefresh) =>
  getAPI("/reports/freight", onRefresh, params || {});
const getStockBalance = (onRefresh) =>
  getAPI("/reports/stock-balance", onRefresh, {});
const getInventoryLedgerReport = (params, onRefresh) =>
  getAPI("/reports/inventory-ledger", onRefresh, params || {});
const getStockAdjustmentReport = (params, onRefresh) =>
  getAPI("/reports/stock-adjustments", onRefresh, params || {});
const getAuditTrailReport = (params, onRefresh) =>
  getAPI("/reports/audit-trail", onRefresh, params || {});
const getAuditTrailEntityTypes = (onRefresh) =>
  getAPI("/reports/audit-trail/entity-types", onRefresh, {});
const getInventoryReport = (params, onRefresh) =>
  getAPI("/reports/inventory", onRefresh, params || {});

const getNotifications = (onRefresh) => getAPI("/notifications", onRefresh, {});

// Master Data - POST
export {
  postUser,
  postUnitConversion,
  postProduct,
  postBrand,
  postUnit,
  postLocation,
  postSupplier,
  postCategory,
  postCustomer,
  postInfoRecord,
};

// Master Data - GET ALL
export {
  getUsers,
  getProducts,
  getBrands,
  getCategories,
  getUnits,
  getLocations,
  getCustomers,
  getSuppliers,
  getInfoRecords,
  getUnitConversion,
};

// Notification
export { getNotifications };

// Master Data - GET BY ID
export {
  getUserById,
  getProductById,
  getCustomerById,
  getSupplierById,
  getBrandById,
  getCategoryById,
  getUnitById,
  getLocationById,
  getInfoRecordById,
};

// Master Data - EDIT BY ID
export {
  putProductById,
  putSupplierById,
  putCustomerById,
  putBrandById,
  putCategoryById,
  putUnitById,
  putLocationById,
  putUnitConvesionById,
};

// Master Data - DELETE BY ID
export { deleteUnitConversionById };

// Master Data - UPDATE STATUS
export {
  updateUserStatus,
  updateProductStatus,
  updateLocationStatus,
  updateSupplierStatus,
  updateCustomerStatus,
};

// UPDATE PASSWORD USER
export { updateUserPassword };

// Transactions - POST
export {
  postPurchaseOrder,
  postInvoiceVerification,
  postPurchaseRequisition,
  postDeliveryOrder,
  postStockTransfer,
  postGoodsReceipt,
  postStockAdjustment,
  postSalesOrder,
  postFreight,
};

// Transactions - GET ALL
export {
  getPurchaseOrders,
  getInvoiceVerification,
  getPurchaseRequisitions,
  getDeliveryOrder,
  getStockTransfer,
  getGoodsReceipt,
  getStockAdjustment,
  getSalesOrder,
};

// Transactions - GET BY ID
export {
  getPurchaseOrderById,
  getInvoiceVerificationById,
  getPurchaseRequisitionById,
  getDeliveryOrderById,
  getStockTransferById,
  getGoodsReceiptById,
  getStockAdjustmentById,
  getSalesOrderById,
};

// Transactions - EDIT BY ID
export {
  putMIFById,
  putPurchaseOrderById,
  putPurchaseRequisitionById,
  putDeliveryOrderById,
  putStockTransferById,
  putGoodsReceiptById,
  putStockAdjustmentById,
  putSalesOrderById,
};

// Transactions - DELETE BY ID
export {
  deletePurchaseOrderById,
  deleteInvoiceVerificationById,
  deletePurchaseRequisitionById,
  deleteDeliveryOrderById,
  deleteStockTransferById,
  deleteGoodsReceiptById,
  deleteStockAdjustmentById,
  deleteSalesOrderById,
};

// Transactions - UPDATE STATUS
export {
  updateInvoiceVerificationStatus,
  updatePurchaseRequisitionStatus,
  updateSalesOrderStatus,
  cancelPurchaseOrderById,
};

// Transactions - GET REFERENCE DATA
export {
  getSOAvailableItemsForDO,
  getSalesOrderByCust,
  getDeliveryOrderByCust,
  getPOItemsForGR,
  getPOsBySupplier,
  getSOsForAllocate,
  getPRAvailableItemsForPO,
  getDOItemsForST,
  getCurrentStock,
  getGoodsReceiptsBySupplier,
  getGRItemsForIV,
  getPOAvailableItemsForGR,
  getAvailableDOsForST,
  getAvailableFreightsBySupplier,
};

// Reports
export {
  getPurchasingReport,
  getFreightReport,
  getStockBalance,
  getAvailableBatches,
  getInventoryLedgerReport,
  getStockAdjustmentReport,
  getAuditTrailReport,
  getAuditTrailEntityTypes,
  getInventoryReport,
};

// Authencation and Authorization Needs
export { getAccessToken, putAccessToken, login, register, authorizedFetch };
