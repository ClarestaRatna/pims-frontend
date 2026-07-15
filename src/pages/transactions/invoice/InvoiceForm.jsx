import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import useResetForm from "../../../hooks/useResetForm";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import InvoiceReferenceInfo from "./InvoiceReferenceInfo";
import getTodayDate from "../../../utils/getTodayDate";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";
import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import {
  getDOsForInvoice,
  getInvoiceById,
  getProducts,
  getSOsForInvoice,
  getUnits,
  postInvoice,
  putInvoiceById,
  getSOItemsForInvoice,
  getDOItemsForInvoice,
  getCustomers,
} from "../../../utils/api";

import getValidUnitsForProduct from "../../../utils/getValidUnitsForProducts";

const taxRate = 0.11;
const paymentOptions = [
  { value: "Cash", label: "Cash" },
  { value: "Credit", label: "Credit" },
  { value: "Transfer", label: "Transfer" },
];

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2 }).format(
    value || 0,
  );

function InvoiceForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const resetForm = useResetForm();

  // State Header
  const [invoiceID, , setInvoiceID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [custID, custChangeHandler, setCustID] = useInput("");
  const [custName, , setCustName] = useInput("");
  const [paymentType, paymentTypeChangeHandler, setPaymentType] = useInput("");
  const [includeTax, setIncludeTax] = React.useState(false);
  const [discount, discountChangeHandler, setDiscount] = useInput(
    "0",
    false,
    true,
  );
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State Detail
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  const [qty, qtyChangeHandler, setQty] = useInput("", false, true);
  const [unitID, unitChangeHandler, setUnitID] = useInput("");
  const [price, priceChangeHandler, setPrice] = useInput("", false, true);
  // State POpUp Reference
  const [SOID, SOChangeHandler, setSOID] = useInput("");
  const [DOID, DOChangeHandler, setDOID] = useInput("");
  const [soItems, setSOItems] = React.useState([]);
  const [doItems, setDOItems] = React.useState([]);
  const [checkedItems, setCheckedItems] = React.useState({});
  // State List Detail Data dan UI
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [editIndex, setEditIndex] = React.useState(null);
  const [productData, setProductData] = React.useState([]);
  const [filteredUnitOptions, setFilteredUnitOptions] = React.useState([]);
  // Opsi Dropdown
  const productParams = React.useMemo(() => ({ active_only: true }), []);
  const customerParams = React.useMemo(() => ({ active_only: true }), []);
  const customerOptions = useFetchOptions(
    getCustomers,
    "cust_id",
    "cust_name",
    true,
    refreshAccessToken,
    "customers",
    customerParams,
  );
  const productOptions = useFetchOptions(
    getProducts,
    "product_id",
    "full_description",
    true,
    refreshAccessToken,
    "products",
    productParams,
  );
  const unitOptions = useFetchOptions(
    getUnits,
    "unit_id",
    "unit_name",
    false,
    refreshAccessToken,
    "units",
  );

  // menampilkan daftar SO dan DO terpilih berdasarkan customer yang dipilih
  const [salesOrderOptions, setSalesOrderOptions] = React.useState([]);
  const [deliveryOrderOptions, setDeliveryOrderOptions] = React.useState([]);
  React.useEffect(() => {
    const fetchOptions = async () => {
      if (!custID) {
        setSalesOrderOptions([]);
        setDeliveryOrderOptions([]);
        return;
      }
      try {
        const soResult = await getSOsForInvoice(custID, refreshAccessToken);
        setSalesOrderOptions(
          (soResult || []).map((item) => ({
            value: item.so_id,
            label: item.so_id,
          })),
        );
        const doResult = await getDOsForInvoice(custID, refreshAccessToken);
        setDeliveryOrderOptions(
          (doResult || []).map((item) => ({
            value: item.do_id,
            label: item.do_id,
          })),
        );
      } catch (error) {
        console.error(error.message);
      }
    };
    fetchOptions();
  }, [custID, refreshAccessToken]);

  const getUnitName = (unitId) =>
    unitOptions.find((opt) => opt.value === unitId)?.label || unitId;

  // kalkukasi otomatis
  const total = React.useMemo(
    () =>
      listItem.reduce((sum, item) => sum + (parseFloat(item.subtotal) || 0), 0),
    [listItem],
  );
  const taxValue = includeTax ? total * taxRate : 0;
  const grandTotal = total + taxValue - (parseFloat(discount) || 0);

  // Fetch product data
  React.useEffect(() => {
    const fetchProductData = async () => {
      try {
        const result = await getProducts({ active_only: true }, refreshAccessToken);
        if (result.status === "success") setProductData(result.data.products);
      } catch (err) {
        console.error(err.message);
      }
    };
    fetchProductData();
  }, [refreshAccessToken]);

  // Auto-fill category
  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || "");
    } else {
      setCategoryID("");
    }
  }, [productID, productData, setCategoryID]);

  // Fetch unit konversi
  React.useEffect(() => {
    const fetchUnits = async () => {
      if (!productID || !productData.length) {
        setFilteredUnitOptions([]);
        return;
      }
      const units = await getValidUnitsForProduct(
        productID,
        productData,
        unitOptions,
        refreshAccessToken,
      );
      setFilteredUnitOptions(units);
    };
    fetchUnits();
  }, [productID, productData, unitOptions, refreshAccessToken]);

  // Fetch available SO items saat SOID berubah di popup
  React.useEffect(() => {
    const fetchSOItems = async () => {
      if (!SOID) {
        setSOItems([]);
        return;
      }
      try {
        const result = await getSOItemsForInvoice(SOID, refreshAccessToken);
        setSOItems(result.data.items || []);
      } catch (error) {
        console.error(error.message);
        setSOItems([]);
      }
    };
    fetchSOItems();
  }, [SOID, refreshAccessToken]);

  // Fetch available DO items saat DOID berubah di popup
  React.useEffect(() => {
    const fetchDOItems = async () => {
      if (!DOID) {
        setDOItems([]);
        return;
      }
      try {
        const result = await getDOItemsForInvoice(DOID, refreshAccessToken);
        setDOItems(result.data.items || []);
      } catch (error) {
        console.error(error.message);
        setDOItems([]);
      }
    };
    fetchDOItems();
  }, [DOID, refreshAccessToken]);

  React.useEffect(() => {
    if (!(isEdit || isView) || !id || !productData.length) return;
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        const result = await getInvoiceById(id, refreshAccessToken);
        const inv = result.data.invoice;
        setInvoiceID(inv.invoice_id);
        setDate(inv.invoice_date?.split("T")[0] || "");
        setCustID(inv.cust_id);
        setCustName(inv.cust_name || "");
        setPaymentType(inv.payment_type);
        setDescription(inv.description || "");
        setDiscount(inv.discount?.toString() || "0");
        setIncludeTax(inv.include_tax || false);
        // map field BE ke field tabel
        const mappedDetails = await Promise.all(
          (inv.details || []).map(async (item) => ({
            category_id: item.category_name,
            product_id: item.product_id,
            full_description: item.product_name,
            qty: parseFloat(item.qty),
            unit_id: item.unit_id,
            price: parseFloat(item.price),
            subtotal: parseFloat(item.subtotal),
            so_id: item.so_id || null,
            do_id: item.do_id || null,
            validUnits: await getValidUnitsForProduct(
              item.product_id,
              productData,
              unitOptions,
              refreshAccessToken,
            ),
            so_qty: item.so_qty || null,
            do_qty: item.do_qty || null,
          })),
        );
        setListItem(mappedDetails);
      } catch (error) {
        console.error("Gagal mengambil data invoice:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData, unitOptions]);

  // Handlers
  const toggleCheckHandler = (refType, productId) => {
    if (refType === "__RESET__") {
      setCheckedItems({});
      return;
    }
    const key = `${refType}-${productId}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyReferenceHandler = (refType) => {
    const items = refType === "SO" ? soItems : doItems;
    const refId = refType === "SO" ? SOID : DOID;
    const selected = items.filter(
      (item) => checkedItems[`${refType}-${item.product_id}`],
    );
    if (selected.length === 0) {
      return;
    }
    setListItem((prev) => {
      const newItems = selected
        .filter((item) =>
          prev.every(
            (old) =>
              !(
                old.product_id === item.product_id &&
                old.so_id === (refType === "SO" ? refId : null) &&
                old.do_id === (refType === "DO" ? refId : null)
              ),
          ),
        )
        .map((item) => ({
          category_id: item.category_name,
          product_id: item.product_id,
          full_description: item.full_description,
          qty: parseFloat(item.qty),
          unit_id: item.unit_id,
          price: 0,
          subtotal: 0,
          so_id: refType === "SO" ? refId : null,
          do_id: refType === "DO" ? refId : null,
          so_qty: refType === "SO" ? item.outstanding_qty : null,
          do_qty: refType === "DO" ? item.qty : null,
        }));
      return [...prev, ...newItems];
    });
    setCheckedItems({});
    alertSuccess(`${selected.length} item berhasil ditambahkan`);
  };

  const addItemHandler = () => {
    if (!productID || !qty || !unitID || !price) {
      alertError("Product, Qty, Unit, dan Price wajib diisi!");
      return;
    }
    if (parseFloat(qty) <= 0) {
      alertError("Qty harus lebih dari 0!");
      return;
    }
    if (parseFloat(price) < 0) {
      alertError("Price tidak boleh negatif!");
      return;
    }
    const selectedProductData = productData.find(
      (p) => p.product_id === productID,
    );
    const selectedProduct = productOptions.find(
      (opt) => opt.value === productID,
    );
    const qtyNum = parseFloat(qty);
    const priceNum = parseFloat(price);
    setListItem((prev) => [
      ...prev,
      {
        category_id: categoryID,
        product_id: productID,
        full_description:
          selectedProductData?.full_description ||
          selectedProduct?.label ||
          productID,
        qty: qtyNum,
        unit_id: unitID,
        price: priceNum,
        subtotal: qtyNum * priceNum,
        so_id: null,
        do_id: null,
      },
    ]);
    setProductID("");
    setCategoryID("");
    setQty("");
    setUnitID("");
    setPrice("");
  };

  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));
  const editItemHandler = (index, field, value) => {
    if ((field === "qty" || field === "price") && value !== "") {
      const num = parseFloat(value);
      if (isNaN(num) || num < 0) {
        alertError(`${field === "qty" ? "Qty" : "Price"} tidak valid!`);
        return;
      }
    }
    // validasi maksimal qty — hanya untuk qty
    if (field === "qty" && value !== "") {
      const num = parseFloat(value);
      const currentItem = listItem[index];
      if (
        currentItem.so_id &&
        currentItem.so_qty &&
        num > parseFloat(currentItem.so_qty)
      ) {
        alertError(
          `Qty tidak boleh melebihi ${parseFloat(currentItem.so_qty)}!`,
        );
        return;
      }
      if (
        currentItem.do_id &&
        currentItem.do_qty &&
        num > parseFloat(currentItem.do_qty)
      ) {
        alertError(
          `Qty tidak boleh melebihi ${parseFloat(currentItem.do_qty)}!`,
        );
        return;
      }
    }
    const updated = [...listItem];
    updated[index] = { ...updated[index], [field]: value };
    if (field === "qty" || field === "price") {
      const q = parseFloat(field === "qty" ? value : updated[index].qty) || 0;
      const p =
        parseFloat(field === "price" ? value : updated[index].price) || 0;
      updated[index].subtotal = q * p;
    }
    if (field === "product_id") {
      const sel = productData.find((p) => p.product_id === value);
      const selOpt = productOptions.find((opt) => opt.value === value);
      updated[index].category_id = sel?.category_name || "";
      updated[index].full_description =
        sel?.full_description || selOpt?.label || value;
      updated[index].unit_id = "";
      updated[index].price = 0;
      updated[index].subtotal = 0;
      updated[index].validUnits = filteredUnitOptions;
    }
    setListItem(updated);
  };

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    if (listItem.length === 0) {
      alertError("Daftar barang tidak boleh kosong!");
      return;
    }

    const payload = {
      invoice_date: date,
      cust_id: custID,
      payment_type: paymentType,
      description: description || null,
      include_tax: includeTax,
      tax_value: taxValue,
      total,
      discount: parseFloat(discount) || 0,
      grand_total: grandTotal,
      details: listItem.map((item) => ({
        product_id: item.product_id,
        so_id: item.so_id || null,
        do_id: item.do_id || null,
        qty: parseFloat(item.qty),
        unit_id: item.unit_id,
        price: parseFloat(item.price),
        subtotal: parseFloat(item.subtotal),
      })),
    };

    try {
      if (isAdd) {
        const result = await postInvoice(payload, refreshAccessToken);
        setInvoiceID(result.data.invoice_id);
      } else {
        await putInvoiceById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/invoice");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/invoice/add");
        }
        resetForm(
          [
            setInvoiceID,
            setCustID,
            setPaymentType,
            setDescription,
            setDiscount,
            setProductID,
            setCategoryID,
            setQty,
            setUnitID,
            setPrice,
            setSOID,
            setDOID,
          ],
          form,
        );
        setDate(getTodayDate());
        setListItem([]);
        setCheckedItems({});
        setIncludeTax(false);
        setEditIndex(null);
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const canEdit = true;
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd ? "Add New Invoice" : isEdit ? "Edit Invoice" : "View Invoice"
        }
        onEdit={
          isView && canEdit
            ? () =>
                navigate(`/transactions/invoice/edit/${encodeURIComponent(id)}`)
            : null
        }
      />
      <form className="p-0 needs-validation" noValidate>
        {/* Header */}
        <FormTransactionContainer title="Header" mode={mode}>
          <div className="row">
            <div className="col-md-6">
              <InputGroup
                label="No."
                value={invoiceID}
                disabled
                placeholder={isAdd ? "Auto generated" : ""}
              />
              <InputGroup
                label="Date"
                type="date"
                value={date}
                onChange={dateChangeHandler}
                disabled={isView}
                required
              />
              {isView ? (
                <InputGroup
                  label="Customer No. - Name"
                  value={`${custID} - ${custName}`}
                  disabled
                />
              ) : (
                <SelectGroup
                  label="Customer No. - Name"
                  value={custID}
                  onChange={custChangeHandler}
                  disabled={isEdit}
                  required
                  options={customerOptions}
                />
              )}
            </div>
            <div className="col-md-6">
              <SelectGroup
                label="Payment Method"
                value={paymentType}
                onChange={paymentTypeChangeHandler}
                disabled={isView}
                required={isAdd || isEdit}
                options={paymentOptions}
              />
              <TextareaGroup
                label="Description"
                value={description}
                onChange={descriptionChangeHandler}
                disabled={isView}
              />
            </div>
          </div>
        </FormTransactionContainer>

        {/* Detail */}
        <FormTransactionContainer title="Detail" mode={mode}>
          {(isAdd || isEdit) && (
            <div className="row">
              <ReferenceBar
                label="Sales Order / Delivery Order"
                toggleModalId="modalInvoiceRef"
              />
              <div className="col-md-6">
                <SelectGroup
                  label="Product No. - Name"
                  value={productID}
                  onChange={productChangeHandler}
                  options={productOptions}
                />
                <div className="row">
                  <div className="col-7">
                    <InputGroup
                      label="Qty"
                      type="number"
                      value={qty}
                      onChange={qtyChangeHandler}
                    />
                  </div>
                  <div className="col-5">
                    <SelectGroup
                      label="Unit"
                      value={unitID}
                      onChange={unitChangeHandler}
                      options={filteredUnitOptions}
                    />
                  </div>
                </div>
                <InputGroup
                  label="Price"
                  type="number"
                  value={price}
                  onChange={priceChangeHandler}
                />
              </div>
              <div className="col-md-6 d-flex flex-column">
                <InputGroup label="Category" value={categoryID} disabled />
                <div className="text-end mt-auto">
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 mb-3"
                    onClick={addItemHandler}
                  >
                    Add to Invoice List
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Invoice List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Qty",
                "Unit",
                "Price",
                "Subtotal",
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "qty",
                "unit_id",
                "price",
                "subtotal",
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Daftar belum ditambahkan."
              actionCell={(col, item) => {
                const index = listItem.findIndex(
                  (i) =>
                    i.product_id === item.product_id &&
                    i.so_id === item.so_id &&
                    i.do_id === item.do_id,
                );
                const isEditing = editIndex === index;
                const hasRef = item.so_id || item.do_id;

                if (col === "product_id") {
                  return isEditing && !hasRef ? (
                    <SelectGroup
                      value={item.product_id}
                      onChange={(e) =>
                        editItemHandler(index, "product_id", e.target.value)
                      }
                      options={productOptions}
                      isTable
                    />
                  ) : (
                    item.product_id
                  );
                }
                if (col === "full_description")
                  return item.full_description || "-";
                if (col === "qty") {
                  return isEditing ? (
                    <InputGroup
                      type="number"
                      value={item.qty}
                      onChange={(e) =>
                        editItemHandler(index, "qty", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    parseFloat(item.qty)
                  );
                }
                if (col === "unit_id") {
                  return isEditing && !hasRef ? (
                    <SelectGroup
                      value={item.unit_id}
                      onChange={(e) =>
                        editItemHandler(index, "unit_id", e.target.value)
                      }
                      options={
                        item.validUnits?.length ? item.validUnits : unitOptions
                      }
                      isTable
                    />
                  ) : (
                    getUnitName(item.unit_id)
                  );
                }
                if (col === "price") {
                  return isEditing ? (
                    <InputGroup
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        editItemHandler(index, "price", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    rupiah(item.price)
                  );
                }
                if (col === "subtotal") return rupiah(item.subtotal);
                if (col === "actions") {
                  return (
                    <div className="d-flex justify-content-center gap-1">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => setEditIndex(null)}
                          className="btn btn-warning btn-sm mb-1 me-2"
                        >
                          <FaCheck />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditIndex(index)}
                          className="btn btn-warning btn-sm mb-1 me-2"
                        >
                          <FaPen />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteItemHandler(index)}
                        className="btn btn-outline-danger btn-sm"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  );
                }
                return item[col] ?? "-";
              }}
            />

            {/* Summary */}
            <div className="mt-4 border rounded p-3 bg-white">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">Total Price</span>
                <span>Rp {rupiah(total)}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span className="text-secondary">Discount</span>
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted">- Rp</span>
                  {isAdd || isEdit ? (
                    <input
                      type="number"
                      className="form-control form-control-sm text-end"
                      style={{ width: "150px" }}
                      value={discount}
                      onChange={discountChangeHandler}
                      min="0"
                    />
                  ) : (
                    <span>{rupiah(discount)}</span>
                  )}
                </div>
              </div>
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <span className="text-secondary">Tax</span>
                <div className="d-flex align-items-center gap-2">
                  {(isAdd || isEdit) && (
                    <div className="form-check mb-0">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="includeTax"
                        checked={includeTax}
                        onChange={(e) => setIncludeTax(e.target.checked)}
                      />
                      <label
                        className="form-check-label text-secondary"
                        htmlFor="includeTax"
                      >
                        Include Tax (11%)
                      </label>
                    </div>
                  )}
                  <span>+ Rp {rupiah(taxValue)}</span>
                </div>
              </div>
              <div className="d-flex justify-content-between py-2 fw-bold fs-6">
                <span>Grand Total</span>
                <span>Rp {rupiah(grandTotal)}</span>
              </div>
            </div>
          </div>
        </FormTransactionContainer>

        <FormFooter
          mode={mode}
          onSave={(e) => submitHandler(e, "SAVE_DATA")}
          onSaveAndNew={(e) => submitHandler(e, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/invoice")}
        />
      </form>

      <InvoiceReferenceInfo
        modalId="modalInvoiceRef"
        SOOptions={salesOrderOptions}
        SOID={SOID}
        SOChangeHandler={SOChangeHandler}
        SOItems={soItems}
        DOOptions={deliveryOrderOptions}
        DOID={DOID}
        DOChangerHandler={DOChangeHandler}
        DOItems={doItems}
        checkedItems={checkedItems}
        onToggleCheck={toggleCheckHandler}
        onApply={applyReferenceHandler}
      />
    </div>
  );
}
export default InvoiceForm;
