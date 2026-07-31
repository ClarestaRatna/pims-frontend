import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import useFetchOptions from "../../../hooks/useFetchOptions";
import {
  getCustomers,
  getProducts,
  getUnits,
  getSalesOrderById,
  postSalesOrder,
  putSalesOrderById,
} from "../../../utils/api";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import FormFooter from "../../../components/ui/FormFooter";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import { getUnitConversion } from "../../../utils/api";
import getValidUnitsForProduct from "../../../utils/getValidUnitsForProducts";

function SOForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [SOID, , setSOID] = useInput("");
  const [custID, custChangeHandler, setCustID] = useInput("");
  const [custName, , setCustName] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  const [qty, qtyChangeHandler, setQty] = useInput("", false, true);
  const [unitID, unitChangeHandler, setUnit] = useInput("");
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [editIndex, setEditIndex] = React.useState(null);
  const [productData, setProductData] = React.useState([]);

  // dropdown unit menampilkan unit konversi dari produk tersebut
  const [filteredUnitOptions, setFilteredUnitOptions] = React.useState([]);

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

  const getUnitName = (unitId) => {
    const found = unitOptions.find((opt) => opt.value === unitId);
    return found ? found.label : unitId;
  };

  // mencegah user memilih produk yang sama utk 2x dengan disable untuk yang sudah dipilih (untuk dropdown input detail)
  const availableProductOptions = productOptions.map((opt) => ({
    ...opt,
    disabled: listItem.some((item) => item.product_id === opt.value),
  }));

  // Fetch unit konversi saat product dipilih (untuk bagian detail)
  React.useEffect(() => {
    let cancelled = false;
    const fetchUnits = async () => {
      try {
        const selected = productData.find((p) => p.product_id === productID);
        const baseUnit = selected
          ? { value: selected.unit_id, label: selected.unit_name }
          : null;
        const convResult = await getUnitConversion(
          productID,
          refreshAccessToken,
        );
        const conversions = (convResult.data.conversions || []).map((c) => ({
          value: c.unit_id,
          label:
            unitOptions.find((u) => u.value === c.unit_id)?.label || c.unit_id,
        }));
        const combined = baseUnit ? [baseUnit, ...conversions] : conversions;
        if (!cancelled) {
          setFilteredUnitOptions([
            ...new Map(combined.map((u) => [u.value, u])).values(),
          ]);
        }
      } catch (error) {
        console.error("Gagal fetch unit konversi:", error.message);
        if (!cancelled) setFilteredUnitOptions([]);
      }
    };
    fetchUnits();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productID, productData, refreshAccessToken]);

  React.useEffect(() => {
    async function fetchProductData() {
      try {
        const result = await getProducts(
          { active_only: true },
          refreshAccessToken,
        );
        if (result.status === "success") setProductData(result.data.products);
      } catch (error) {
        console.error("Gagal fetch products:", error.message);
      }
    }
    fetchProductData();
  }, [refreshAccessToken]);

  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || "");
    } else {
      setCategoryID("");
    }
  }, [productID, productData, setCategoryID]);

  React.useEffect(() => {
    if ((isEdit || isView) && id && productData.length > 0) {
      const fetchSODetail = async () => {
        try {
          setLoading(true);
          const result = await getSalesOrderById(id, refreshAccessToken);
          const so = result.data.so;
          setSOID(so.so_id);
          setCustID(so.cust_id);
          setCustName(so.cust_name || "");
          setDate(so.so_date?.split("T")[0] || "");
          setDescription(so.description || "");
          const mapped = await Promise.all(
            (so.details || []).map(async (item) => ({
              category_id: item.category,
              product_id: item.product_id,
              full_description: item.product_name,
              order_qty: item.order_qty,
              unit_id: item.unit_id,
              unit_name: item.unit_name,
              base_unit_qty: item.base_unit_qty,
              outstanding_qty: item.outstanding_qty,
              validUnits: await getValidUnitsForProduct(
                item.product_id,
                productData,
                unitOptions,
                refreshAccessToken,
              ),
            })),
          );
          setListItem(mapped);
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchSODetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData, unitOptions]);

  const addItemHandler = async () => {
    if (!productID || !qty || !unitID) {
      return await alertError("Product, Qty, dan Unit wajib diisi!");
    }
    if (parseFloat(qty) <= 0) {
      return await alertError("Qty harus lebih dari 0!");
    }
    if (listItem.find((item) => item.product_id === productID)) {
      return await alertError("Produk sudah ada di dalam list!");
    }
    const selectedProduct = productOptions.find(
      (opt) => opt.value === productID,
    );
    const selectedProductData = productData.find(
      (p) => p.product_id === productID,
    );
    const validUnitsForLineItem = await getValidUnitsForProduct(
      productID,
      productData,
      unitOptions,
      refreshAccessToken,
    );
    setListItem((prev) => [
      ...prev,
      {
        category_id: categoryID,
        product_id: productID,
        full_description:
          selectedProductData?.full_description ||
          selectedProduct?.label ||
          productID,
        order_qty: parseFloat(qty),
        unit_id: unitID,
        validUnits: validUnitsForLineItem,
      },
    ]);
    setProductID("");
    setCategoryID("");
    setQty("");
    setUnit("");
  };

  const editItemHandler = async (index, field, value) => {
    // cegah duplikat product saat inline edit
    if (field === "product_id") {
      const isDup = listItem.some(
        (item, i) => i !== index && item.product_id === value,
      );
      if (isDup) {
        alertError("Produk sudah ada di dalam list!");
        return;
      }
    }
    // validasi qty saat inline edit
    if (field === "order_qty") {
      const num = parseFloat(value);
      if (value !== "" && (isNaN(num) || num <= 0)) {
        alertError("Qty harus lebih dari 0!");
        return;
      }
    }
    const updated = [...listItem];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    if (field === "product_id") {
      const selectedProduct = productData.find((p) => p.product_id === value);
      const selectedOpt = productOptions.find((opt) => opt.value === value);
      updated[index]["category_id"] = selectedProduct?.category_name || "";
      updated[index]["full_description"] =
        selectedProduct?.full_description || selectedOpt?.label || value;
      updated[index]["validUnits"] = await getValidUnitsForProduct(
        value,
        productData,
        unitOptions,
        refreshAccessToken,
      );
      updated[index]["unit_id"] = ""; // reset unit saat produk ganti
    }
    setListItem(updated);
  };

  const deleteItemHandler = (idx) => {
    setListItem((prev) => prev.filter((_, i) => i !== idx));
  };

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    if (listItem.length === 0) {
      return await alertError("Daftar item tidak boleh kosong!");
    }
    const username = user?.username || user?.name || "";
    const payload = {
      cust_id: custID,
      so_date: date,
      description: description || null,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        product_id: item.product_id,
        order_qty: parseFloat(item.order_qty),
        unit_id: item.unit_id,
      })),
    };
    try {
      if (isAdd) {
        const result = await postSalesOrder(payload, refreshAccessToken);
        setSOID(result.data.so_id);
      } else {
        await putSalesOrderById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/sales-order");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/sales-order/add");
        }
        setSOID("");
        setCustID("");
        setDate(getTodayDate());
        setDescription("");
        setListItem([]);
        setEditIndex(null);
        setProductID("");
        setCategoryID("");
        setQty("");
        setUnit("");
        form.classList.remove("was-validated");
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const userRole = user !== null ? user.role : "";
  const canEdit = userRole !== "purchasing" && userRole !== "inventory";

  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? "Add New Sales Order"
            : isEdit
              ? "Edit Sales Order"
              : "View Sales Order"
        }
        onEdit={
          isView && canEdit
            ? () =>
                navigate(
                  `/transactions/sales-order/edit/${encodeURIComponent(id)}`,
                )
            : null
        }
      />
      <form className="p-0 needs-validation" noValidate>
        <FormTransactionContainer title="Header" mode={mode}>
          <div className="row">
            <div className="col-md-6">
              <InputGroup
                label="No."
                value={SOID}
                disabled={true}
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
              <TextareaGroup
                label="Description"
                value={description}
                onChange={descriptionChangeHandler}
                disabled={isView}
              />
            </div>
          </div>
        </FormTransactionContainer>
        <FormTransactionContainer title="Detail" mode={mode}>
          {(isAdd || isEdit) && (
            <div className="row">
              <div className="col-md-6">
                <SelectGroup
                  label="Product No. - Name"
                  value={productID}
                  onChange={productChangeHandler}
                  options={availableProductOptions}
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
              </div>
              <div className="col-md-6 d-flex flex-column">
                <InputGroup label="Category" value={categoryID} disabled />
                <div className="text-end mt-auto">
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 mb-3"
                    onClick={addItemHandler}
                  >
                    Add to Sales Order List
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Sales Order List</h6>
            </div>
            <TransactionDataTable
              key={listItem.length}
              headers={[
                "Category",
                "No.",
                "Product",
                "Qty",
                "Unit",
                ...(isView ? ["Base Unit Qty", "Outstanding Qty"] : []),
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "order_qty",
                "unit_id",
                ...(isView ? ["base_unit_qty", "outstanding_qty"] : []),
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Daftar belum ditambahkan."
              actionCell={(col, item) => {
                const index = listItem.findIndex(
                  (i) => i.product_id === item.product_id,
                );
                const isEditing = editIndex === index;
                const canEdit =
                  !item.outstanding_qty ||
                  parseFloat(item.outstanding_qty) ===
                    parseFloat(item.base_unit_qty);

                if (col === "product_id") {
                  return isEditing && canEdit ? (
                    <SelectGroup
                      value={item.product_id}
                      onChange={(e) =>
                        editItemHandler(index, "product_id", e.target.value)
                      }
                      options={productOptions}
                      isTable={true}
                    />
                  ) : (
                    item.product_id
                  );
                }
                if (col === "full_description") {
                  return item.full_description || "";
                }
                if (col === "order_qty") {
                  return isEditing && canEdit ? (
                    <InputGroup
                      type="number"
                      value={item.order_qty}
                      onChange={(e) =>
                        editItemHandler(index, "order_qty", e.target.value)
                      }
                      isTable={true}
                    />
                  ) : (
                    item.order_qty
                  );
                }
                if (col === "unit_id") {
                  return isEditing && canEdit ? (
                    <SelectGroup
                      value={item.unit_id}
                      onChange={(e) =>
                        editItemHandler(index, "unit_id", e.target.value)
                      }
                      options={
                        item.validUnits?.length ? item.validUnits : unitOptions
                      }
                      isTable={true}
                    />
                  ) : (
                    getUnitName(item.unit_id)
                  );
                }
                if (col === "base_unit_qty") {
                  return item.base_unit_qty !== undefined &&
                    item.base_unit_qty !== null
                    ? parseFloat(item.base_unit_qty)
                    : "-";
                }
                if (col === "outstanding_qty") {
                  return item.outstanding_qty !== undefined &&
                    item.outstanding_qty !== null
                    ? parseFloat(item.outstanding_qty)
                    : "-";
                }
                if (col === "actions") {
                  if (!canEdit) {
                    return (
                      <span className="badge bg-secondary text-white">
                        Terkunci
                      </span>
                    );
                  }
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
                return item[col] || "";
              }}
              numericColumns={["order_qty", "base_unit_qty", "outstanding_qty"]}
            />
          </div>
        </FormTransactionContainer>
        <FormFooter
          mode={mode}
          onSave={(e) => submitHandler(e, "SAVE_DATA")}
          onSaveAndNew={(e) => submitHandler(e, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/sales-order")}
        />
      </form>
    </div>
  );
}

export default SOForm;
