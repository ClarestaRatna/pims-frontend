import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import useFetchOptions from "../../../hooks/useFetchOptions";
import {
  getProducts,
  getUnits,
  getPurchaseRequisitionById,
  postPurchaseRequisition,
  putPurchaseRequisitionById,
  getUnitConversion,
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
import getValidUnitsForProduct from "../../../utils/getValidUnitsForProducts";

function PRForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  // State Header
  const [PRID, , setPRID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  // State Detail
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  const [qty, qtyChangeHandler, setQty] = useInput("", false, true);
  const [unitID, unitChangeHandler, setUnitID] = useInput("");
  const [requiredDate, requiredDateChangeHandler, setRequiredDate] =
    useInput("");
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State List Detail Data dan Loading
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  // State Edit dan Active Handling
  const [editIndex, setEditIndex] = React.useState(null);
  // State Ambil Nama Kategori di Product List
  const [productData, setProductData] = React.useState([]); // seluruh data produk aktif secara lengkap
  // dropdown unit menampilkan unit konversi dari produk tersebut
  const [filteredUnitOptions, setFilteredUnitOptions] = React.useState([]);

  const [prStatus, setPRStatus] = React.useState("");

  // Opsi Dropdown
  const productParams = React.useMemo(() => ({ active_only: true }), []);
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

  // mencegah user memilih produk yang sama utk 2x dengan disable untuk yang sudah dipilih (untuk dropdown input detail)
  const availableProductOptions = productOptions.map((opt) => ({
    ...opt,
    disabled: listItem.some((item) => item.product_id === opt.value),
  }));

  // Fetch unit konversi saat product dipilih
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
  }, [productID, productData, refreshAccessToken, unitOptions]);

  // Fetch product data untuk auto-fill category
  React.useEffect(() => {
    async function fetchProductData() {
      try {
        const result = await getProducts(
          { active_only: true },
          refreshAccessToken,
        );
        if (result.status === "success") {
          setProductData(result.data.products);
        }
      } catch (error) {
        console.error("Gagal fetch products:", error.message);
      }
    }
    fetchProductData();
  }, [refreshAccessToken]);

  // Auto-fill category saat product dipilih
  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || ""); // ← pakai category_name dari JOIN
    } else {
      setCategoryID("");
    }
  }, [productID, productData, setCategoryID]);

  React.useEffect(() => {
    if ((isEdit || isView) && id) {
      const fetchPRDetail = async () => {
        try {
          setLoading(true);
          const result = await getPurchaseRequisitionById(
            id,
            refreshAccessToken,
          );
          const pr = result.data.pr;
          setPRID(pr.pr_id);
          setPRStatus(pr.status || "");
          setDate(
            pr.request_date
              ? new Date(pr.request_date).toISOString().split("T")[0]
              : getTodayDate(),
          );
          // map field BE ke field tabel
          const mappedDetails = await Promise.all(
            (pr.details || []).map(async (item) => ({
              category_id: item.category,
              product_id: item.product_id,
              full_description: item.product_name,
              qty_requested: item.qty_requested,
              unit_id: item.unit_id,
              unit_name: item.unit_name,
              required_date: item.required_date?.split("T")[0] || "",
              fulfilled_qty: item.fulfilled_qty,
              received_date: item.received_date?.split("T")[0] || "",
              status: item.status,
              description: item.description,
              validUnits: await getValidUnitsForProduct(
                item.product_id,
                productData,
                unitOptions,
                refreshAccessToken,
              ),
            })),
          );
          setListItem(mappedDetails);
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchPRDetail();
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
    setListItem((prev) => [
      ...prev,
      {
        product_id: productID,
        category_id: categoryID,
        full_description: selectedProduct ? selectedProduct.label : productID,
        qty_requested: parseFloat(qty),
        unit_id: unitID,
        required_date: requiredDate,
        description: description,
        validUnits: filteredUnitOptions,
      },
    ]);
    setProductID("");
    setCategoryID("");
    setQty("");
    setUnitID("");
    setRequiredDate("");
    setDescription("");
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
    if (field === "qty_requested") {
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
      const selProd = productData.find((p) => p.product_id === value);
      const selOpt = productOptions.find((opt) => opt.value === value);
      updated[index]["category_id"] = selProd?.category_name || "";
      updated[index]["full_description"] =
        selProd?.full_description || selOpt?.label || value;
      updated[index]["unit_id"] = "";
      updated[index]["validUnits"] = await getValidUnitsForProduct(
        value,
        productData,
        unitOptions,
        refreshAccessToken,
      );
    }
    setListItem(updated);
  };
  const deleteItemHandler = (indexToDelete) => {
    setListItem((prev) => prev.filter((_, index) => index !== indexToDelete));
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
      request_date: date,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        product_id: item.product_id,
        required_date: item.required_date || null,
        qty_requested: parseFloat(item.qty_requested),
        unit_id: item.unit_id,
        description: item.description || null,
      })),
    };
    try {
      if (isAdd) {
        const result = await postPurchaseRequisition(
          payload,
          refreshAccessToken,
        );
        setPRID(result.data.pr_id);
      } else {
        await putPurchaseRequisitionById(id, payload, refreshAccessToken);
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate("/transactions/purchase-requisition");
      } else {
        if (isEdit) return navigate("/transactions/purchase-requisition/add");
        setPRID("");
        setDate(getTodayDate());
        setListItem([]);
        form.classList.remove("was-validated");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const getUnitName = (unitId) => {
    const found = unitOptions.find((opt) => opt.value === unitId);
    return found ? found.label : unitId;
  };
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? "Add New Purchase Requisition"
            : isEdit
              ? "Edit Purchase Requisition"
              : "View Purchase Requisition"
        }
        onEdit={
          isView && prStatus !== "completed"
            ? () =>
                navigate(
                  `/transactions/purchase-requisition/edit/${encodeURIComponent(id)}`,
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
                value={PRID}
                placeholder={isAdd ? "Auto generated" : ""}
                disabled={true}
              />
            </div>
            <div className="col-md-6">
              <InputGroup
                label="Date"
                type="date"
                value={date}
                onChange={dateChangeHandler}
                disabled={isView}
                required
              />
            </div>
          </div>
        </FormTransactionContainer>
        <FormTransactionContainer title="Detail" mode={mode}>
          {(isAdd || isEdit) && (
            <div className="col-12">
              <div className="row">
                <div className="col-md-6">
                  <SelectGroup
                    label="Product No. - Name"
                    value={productID}
                    onChange={productChangeHandler}
                    options={availableProductOptions}
                  />
                </div>
                <div className="col-md-6">
                  <InputGroup label="Category" value={categoryID} disabled />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <div className="row">
                    <div className="col-7">
                      <InputGroup
                        label="Requested Qty"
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
                <div className="col-md-6">
                  <InputGroup
                    label="Required Date"
                    type="date"
                    value={requiredDate}
                    onChange={requiredDateChangeHandler}
                    disabled={isView}
                    min={date}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <TextareaGroup
                    label="Description"
                    value={description}
                    onChange={descriptionChangeHandler}
                    disabled={isView}
                  />
                </div>
                <div className="col-md-6 d-flex flex-column">
                  <div className="text-end mt-auto">
                    <button
                      type="button"
                      className="btn btn-primary px-4 py-2 mb-3"
                      onClick={addItemHandler}
                    >
                      Add to Purchase Requisition List
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Purchase Requisition List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Requested Qty",
                "Unit",
                "Required Date",
                ...(isEdit || isView ? ["Fulfilled Qty"] : []),
                ...(isView ? ["Received Date"] : []),
                ...(isEdit || isView ? ["Status"] : []),
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "qty_requested",
                "unit_id",
                "required_date",
                ...(isEdit || isView ? ["fulfilled_qty"] : []),
                ...(isView ? ["received_date"] : []),
                ...(isEdit || isView ? ["status"] : []),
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
                  !item.fulfilled_qty || parseFloat(item.fulfilled_qty) === 0;

                // kolom product
                if (col === "product_id") {
                  return isEditing && canEdit ? (
                    <SelectGroup
                      value={item.product_id}
                      onChange={(event) =>
                        editItemHandler(index, "product_id", event.target.value)
                      }
                      options={productOptions}
                      isTable={true}
                    />
                  ) : (
                    item.product_id
                  );
                }
                // kolom full description
                if (col === "full_description") {
                  return item.full_description || "-";
                }
                // kolom qty_requested
                if (col === "qty_requested") {
                  return isEditing && canEdit ? (
                    <InputGroup
                      type="number"
                      value={item.qty_requested}
                      onChange={(event) =>
                        editItemHandler(
                          index,
                          "qty_requested",
                          event.target.value,
                        )
                      }
                      isTable={true}
                    />
                  ) : (
                    item.qty_requested
                  );
                }
                // kolom unit
                if (col === "unit_id") {
                  return isEditing && canEdit ? (
                    <SelectGroup
                      value={item.unit_id}
                      onChange={(event) =>
                        editItemHandler(index, "unit_id", event.target.value)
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
                // kolom required_date
                if (col === "required_date") {
                  return isEditing && canEdit ? (
                    <InputGroup
                      type="date"
                      value={item.required_date?.split("T")[0] || ""}
                      onChange={(e) =>
                        editItemHandler(index, "required_date", e.target.value)
                      }
                      isTable={true}
                      min={date}
                    />
                  ) : (
                    item.required_date?.split("T")[0] || ""
                  );
                }
                // kolom actions
                if (col === "actions") {
                  if (!canEdit) {
                    return (
                      <span className="bg-secondary-subtle p-1">Terkunci</span>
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
              numericColumns={["qty_requested", "fulfilled_qty"]}
            />
          </div>
        </FormTransactionContainer>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/purchase-requisition")}
        />
      </form>
    </div>
  );
}

export default PRForm;
