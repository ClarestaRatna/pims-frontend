import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useFetchOptions from "../../../hooks/useFetchOptions";
import useInput from "../../../hooks/useInput";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import FormFooter from "../../../components/ui/FormFooter";
import useResetForm from "../../../hooks/useResetForm";
import getTodayDate from "../../../utils/getTodayDate";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import {
  getLocations,
  getProducts,
  getStockAdjustmentById,
  postStockAdjustment,
  putStockAdjustmentById,
  getCurrentStock,
} from "../../../utils/api";

function SAForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const resetForm = useResetForm();

  // State Header
  const [adjID, , setAdjID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [locationID, locationChangeHandler, setLocationID] = useInput("");
  const [reason, reasonChangeHandler, setReason] = useInput("");
  const createdBy = user?.username || user?.name || ""; // ambil dari username
  // State Detail
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  const [currentStock, , setCurrentStock] = useInput("", false, true);
  const [qtyChange, qtyChangeHandler, setQtyChange] = useInput(
    "",
    false,
    false,
  );
  const [unitID, , setUnitID] = useInput("");
  const [unitName, , setUnitName] = useInput("");
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State List Detail Data dan Loading
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  // State Edit dan Active Handling
  const [editIndex, setEditIndex] = React.useState(null);
  const [productData, setProductData] = React.useState([]); // seluruh data produk aktif secara lengkap
  // Opsi Dropdown
  const productParams = React.useMemo(() => ({ active_only: true }), []);
  const locationParams = React.useMemo(() => ({ active_only: true }), []);
  const productOptions = useFetchOptions(
    getProducts,
    "product_id",
    "full_description",
    true,
    refreshAccessToken,
    "products",
    productParams,
  );
  const locationOptions = useFetchOptions(
    getLocations,
    "location_id",
    "location_name",
    false,
    refreshAccessToken,
    "locations",
    locationParams,
  );

  // fetch product data
  React.useEffect(() => {
    const fetchProductData = async () => {
      try {
        const result = await getProducts(
          { active_only: true },
          refreshAccessToken,
        );
        if (result.status === "success") setProductData(result.data.products);
      } catch (error) {
        console.error(error.message);
      }
    };
    fetchProductData();
  }, [refreshAccessToken]);
  // auto fill category dan unit saat product dipilih
  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || "");
      setUnitID(selected?.unit_id || "");
      setUnitName(selected?.unit_name || "");
    } else {
      setCategoryID("");
      setUnitID("");
      setUnitName("");
      setCurrentStock("");
    }
  }, [
    productID,
    productData,
    setCategoryID,
    setUnitID,
    setUnitName,
    setCurrentStock,
  ]);
  // fetch current stock from inventory ledger after product and location selected
  React.useEffect(() => {
    const fetchCurrentStock = async () => {
      if (!productID || !locationID) {
        setCurrentStock("");
        return;
      }
      try {
        const result = await getCurrentStock(
          productID,
          locationID,
          refreshAccessToken,
        );
        setCurrentStock((result.data.current_stock ?? 0).toString());
      } catch (error) {
        console.error("Gagal mengambil current stock:", error.message);
        setCurrentStock("0");
      }
    };
    fetchCurrentStock();
  }, [productID, locationID, refreshAccessToken, setCurrentStock]);
  // fetch SA untuk edit/view
  React.useEffect(() => {
    if (!(isEdit || isView) || !id || !productData.length) {
      return;
    }
    const fetchSA = async () => {
      try {
        setLoading(true);
        const result = await getStockAdjustmentById(id, refreshAccessToken);
        const sa = result.data.stockAdjustment;
        setAdjID(sa.adj_id);
        setDate(sa.adj_date?.split("T")[0] || "");
        setLocationID(sa.location_id);
        setReason(sa.reason || "");
        const mappedDetails = (sa.details || []).map((item) => ({
          category_id: item.category_name,
          product_id: item.product_id,
          full_description: item.product_name,
          current_stock: parseFloat(item.current_stock),
          qty_change: parseFloat(item.qty_change),
          unit_id: item.unit_id,
          unit_name: item.unit_name,
          description: item.description || "",
        }));
        setListItem(mappedDetails);
      } catch (error) {
        console.error("Gagal mengambil data SA:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSA();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData]);

  // Handlers
  const addItemHandler = () => {
    if (!productID || !locationID) {
      alertError("Product dan Location wajib diisi!");
      return;
    }
    if (!qtyChange || qtyChange === "") {
      alertError("Qty Change wajib diisi!");
      return;
    }
    const parsedCurrent = parseFloat(currentStock) || 0;
    const parsedQtyChange = parseFloat(qtyChange);
    if (parsedCurrent + parsedQtyChange < 0) {
      alertError(
        `Stok tidak boleh menjadi negatif! Stok saat ini: ${parsedCurrent}, Perubahan: ${parsedQtyChange}`,
      );
      return;
    }
    // cek duplikat product
    if (listItem.some((item) => item.product_id === productID)) {
      alertError("Product sudah ada di daftar!");
      return;
    }
    const selectedProduct = productData.find((p) => p.product_id === productID);
    const selectedOpt = productOptions.find((opt) => opt.value === productID);
    setListItem((prev) => [
      ...prev,
      {
        category_id: categoryID,
        product_id: productID,
        full_description:
          selectedProduct?.full_description || selectedOpt?.label || productID,
        current_stock: parsedCurrent,
        qty_change: parsedQtyChange,
        unit_id: unitID,
        unit_name: unitName,
        description: description,
      },
    ]);
    setProductID("");
    setCategoryID("");
    setCurrentStock("");
    setUnitID("");
    setUnitName("");
    setQtyChange("");
    setDescription("");
  };
  const editItemHandler = (index, field, value) => {
    if (field === "qty_change" && value !== "") {
      const parsedQtyChange = parseFloat(value);
      const currentItem = listItem[index];
      if (parseFloat(currentItem.current_stock) + parsedQtyChange < 0) {
        return alertError(
          `Stok tidak boleh menjadi negatif! Stok saat ini: ${currentItem.current_stock}`,
        );
      }
    }
    const updated = [...listItem];
    updated[index] = { ...updated[index], [field]: value };
    setListItem(updated);
  };
  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));
  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }
    if (listItem.length === 0) {
      return alertError("Daftar item tidak boleh kosong!");
    }
    for (const item of listItem) {
      if (item.qty_change === "" || isNaN(parseFloat(item.qty_change))) {
        return alertError("Qty wajib diisi!");
      }
    }
    const username = user?.username || user?.name || "";
    const payload = {
      adj_date: date,
      location_id: locationID,
      reason: reason || null,
      created_by: createdBy,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        product_id: item.product_id,
        current_stock: parseFloat(item.current_stock),
        qty_change: parseFloat(item.qty_change),
        unit_id: item.unit_id,
        description: item.description || null,
      })),
    };
    try {
      if (isAdd) {
        const result = await postStockAdjustment(payload, refreshAccessToken);
        setAdjID(result.data.adj_id);
      } else {
        await putStockAdjustmentById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/stock-adjustment");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/stock-adjustment/add");
        }
        resetForm([setAdjID, setLocationID, setReason], form);
        setDate(getTodayDate());
        setListItem([]);
        setEditIndex(null);
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }
  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? "Add New Stock Adjustment"
            : isEdit
              ? "Edit Stock Adjustment"
              : "View Stock Adjustment"
        }
        onEdit={
          isView
            ? () =>
                navigate(
                  `/transactions/stock-adjustment/edit/${encodeURIComponent(id)}`,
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
                value={adjID}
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
              <SelectGroup
                label="Location"
                value={locationID}
                onChange={locationChangeHandler}
                disabled={isEdit || isView}
                required
                options={locationOptions}
              />
            </div>
            <div className="col-md-6">
              <InputGroup label="Created By" value={createdBy} disabled />
              <TextareaGroup
                label="Reason"
                value={reason}
                onChange={reasonChangeHandler}
                disabled={isView}
                required
              />
            </div>
          </div>
        </FormTransactionContainer>
        <FormTransactionContainer title="Detail" mode={mode}>
          {(isAdd || isEdit) && (
            <>
              <div className="row">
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
                        label="Current Stock"
                        value={currentStock}
                        disabled
                      />
                    </div>
                    <div className="col-5">
                      <InputGroup label="Unit" value={unitName} disabled />
                    </div>
                  </div>
                  <InputGroup
                    type="number"
                    label="Qty Change"
                    value={qtyChange}
                    onChange={qtyChangeHandler}
                  />
                </div>
                <div className="col-md-6 d-flex flex-column">
                  <InputGroup label="Category" value={categoryID} disabled />
                  <TextareaGroup
                    label="Description"
                    className="d-flex flex-column align-items-stretch h-100 flex-grow-1"
                    value={description}
                    onChange={descriptionChangeHandler}
                    required={(isAdd || isEdit) && listItem.length === 0}
                  />
                </div>
              </div>
              <div className="text-end mt-auto">
                <button
                  type="button"
                  className="btn btn-primary px-4 py-2 mb-3"
                  onClick={addItemHandler}
                >
                  Add to Stock Adjustment List
                </button>
              </div>
            </>
          )}
          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Stock Adjustment List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Current Stock",
                "Qty",
                "Unit",
                "Description",
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "current_stock",
                "qty_change",
                "unit_id",
                "description",
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Daftar belum ditambahkan."
              actionCell={(col, item) => {
                const index = listItem.findIndex(
                  (i) => i.product_id === item.product_id,
                );
                const isEditing = editIndex === index;

                if (col === "full_description")
                  return item.full_description || "-";
                if (col === "unit_id")
                  return item.unit_name || item.unit_id || "-";
                if (col === "current_stock")
                  return parseFloat(item.current_stock);
                if (col === "qty_change") {
                  return isEditing ? (
                    <InputGroup
                      type="number"
                      value={item.qty_change}
                      onChange={(e) =>
                        editItemHandler(index, "qty_change", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    parseFloat(item.qty_change)
                  );
                }
                if (col === "description") {
                  return isEditing ? (
                    <InputGroup
                      value={item.description}
                      onChange={(e) =>
                        editItemHandler(index, "description", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    item.description || "-"
                  );
                }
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
              numericColumns={["current_stock", "qty_change"]}
            />
          </div>
        </FormTransactionContainer>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/stock-adjustment")}
        />
      </form>
    </div>
  );
}

export default SAForm;
