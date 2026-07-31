import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import {
  getAvailableDOsForST,
  getLocations,
  getProducts,
  getUnits,
  getStockTransferById,
  postStockTransfer,
  putStockTransferById,
  getDOItemsForST,
} from "../../../utils/api";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import AuthContext from "../../../contexts/AuthContext";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import ReferenceDataInfo from "../../../components/ui/transactions/ReferenceDataInfo";
import useFetchOptions from "../../../hooks/useFetchOptions";
import useResetForm from "../../../hooks/useResetForm";
import { alertSuccess, alertError } from "../../../utils/alert";

const headersDO = [
  "Category",
  "No.",
  "Product",
  "Qty",
  "Total",
  "Unit",
  "Actions",
];
const columnsDO = [
  "category_name",
  "product_id",
  "full_description",
  "qty",
  "total",
  "unit_name",
];

function STForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const resetForm = useResetForm();

  // State Header
  const [STID, , setSTID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [fromLocID, , setFromLocID] = useInput("LOC-002"); // INT
  const [toLocID, , setToLocID] = useInput("LOC-001"); // JNJ
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State DO Reference
  const [DOID, DOChangeHandler, setDOID] = useInput("");
  const [DOItems, setDOItems] = React.useState([]);
  const [checkedDOItems, setCheckedDOItems] = React.useState({});
  const [appliedDOID, setAppliedDOID] = React.useState(""); // DO yang sudah diapply
  // State List Detail Data dan Loading
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [productData, setProductData] = React.useState([]); // seluruh data produk aktif secara lengkap
  const [editIndex, setEditIndex] = React.useState(null);
  // Opsi Dropdown
  const locationParams = React.useMemo(() => ({ active_only: true }), []);
  const locationOptions = useFetchOptions(
    getLocations,
    "location_id",
    "location_name",
    false,
    refreshAccessToken,
    "locations",
    locationParams,
  );
  const deliveryOrderOptions = useFetchOptions(
    getAvailableDOsForST,
    "do_id",
    "do_id",
    false,
    refreshAccessToken,
    "deliveryOrders",
  );
  const unitOptions = useFetchOptions(
    getUnits,
    "unit_id",
    "unit_name",
    false,
    refreshAccessToken,
    "units",
  );

  const getUnitName = (unitId) =>
    unitOptions.find((opt) => opt.value === unitId)?.label || unitId;

  // fetch product data
  React.useEffect(() => {
    const fetch = async () => {
      try {
        const result = await getProducts(
          { active_only: true },
          refreshAccessToken,
        );
        if (result.status === "success") {
          setProductData(result.data.products);
        }
      } catch (error) {
        console.error(error.message);
      }
    };
    fetch();
  }, [refreshAccessToken]);
  // Fetch DO items saat DOID berubah di popup
  React.useEffect(() => {
    const fetchDOItems = async () => {
      if (!DOID) {
        setDOItems([]);
        return;
      }
      try {
        const result = await getDOItemsForST(DOID, refreshAccessToken);
        setDOItems(result.data.items || []);
        setCheckedDOItems({});
      } catch (error) {
        console.error(error.message);
        setDOItems([]);
      }
    };
    fetchDOItems();
  }, [DOID, refreshAccessToken]);
  // fetch ST untuk edit/view
  React.useEffect(() => {
    if (!(isEdit || isView) || !id || !productData.length) {
      return;
    }
    const fetchStockTransferDetail = async () => {
      try {
        setLoading(true);
        const result = await getStockTransferById(id, refreshAccessToken);
        const st = result.data.stockTransfer;
        setSTID(st.st_id);
        setDate(st.transfer_date?.split("T")[0] || "");
        setFromLocID(st.from_loc_id);
        setToLocID(st.to_loc_id);
        setDescription(st.description || "");
        setAppliedDOID(st.do_id);
        setDOID(st.do_id);
        const mappedDetails = (st.details || []).map((item) => ({
          category_id: item.category_name,
          product_id: item.product_id,
          do_detail_id: item.do_detail_id,
          full_description: item.product_name,
          qty: parseFloat(item.qty),
          unit_id: item.unit_id,
          do_total_qty: parseFloat(item.do_total_qty) || parseFloat(item.qty),
        }));
        setListItem(mappedDetails);
      } catch (error) {
        console.error("Gagal mengambil data ST:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStockTransferDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData]);

  // Handlers
  const toggleCheckDOHandler = (do_detail_id) => {
    setCheckedDOItems((prev) => ({
      ...prev,
      [do_detail_id]: !prev[do_detail_id],
    }));
  };

  const applyDOHandler = () => {
    const selectedItems = DOItems.filter(
      (item) => checkedDOItems[item.do_detail_id] === true,
    );
    if (selectedItems.length === 0) {
      alertError("Wajib pilih minimal satu item!");
      return;
    }
    // 1 ST hanya bisa 1 DO
    if (appliedDOID && appliedDOID !== DOID) {
      alertError("1 Stock Transfer hanya bisa untuk 1 Delivery Order!");
      return;
    }
    const newItems = selectedItems.map((item) => {
      // qty di ST = total (base unit qty) dari DO
      const baseQty = parseFloat(item.total);
      const sel = productData.find((p) => p.product_id === item.product_id);
      return {
        category_id: item.category_name,
        product_id: item.product_id,
        do_detail_id: item.do_detail_id,
        full_description: item.full_description,
        qty: baseQty,
        unit_id: sel?.unit_id || item.unit_id, // base unit dari product
        do_total_qty: baseQty, // untuk validasi max qty
      };
    });
    // Filter duplikat berdasarkan do_detail_id
    setListItem((prev) => {
      const existingIds = prev.map((i) => i.do_detail_id);
      const filtered = newItems.filter(
        (i) => !existingIds.includes(i.do_detail_id),
      );
      return [...prev, ...filtered];
    });
    setAppliedDOID(DOID);
    setCheckedDOItems({});
    alertSuccess(`${selectedItems.length} item berhasil ditambahkan`);
  };

  const editItemHandler = (index, field, value) => {
    if (field === "qty") {
      const parsedQty = parseFloat(value);
      const currentItem = listItem[index];
      if (value !== "" && (isNaN(parsedQty) || parsedQty <= 0)) {
        alertError("Qty harus lebih dari 0!");
        return;
      }
      if (parsedQty > parseFloat(currentItem.do_total_qty)) {
        alertError(
          `Qty tidak boleh melebihi ${parseFloat(currentItem.do_total_qty)}!`,
        );
        return;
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
    if (!appliedDOID && listItem.length === 0) {
      alertError("Wajib pilih referensi Delivery Order!");
      return;
    }
    if (listItem.length === 0) {
      alertError("Daftar item tidak boleh kosong!");
      return;
    }
    const username = user?.username || user?.name || "";
    const payload = {
      ...(isAdd && { do_id: appliedDOID }),
      transfer_date: date,
      from_loc_id: fromLocID,
      to_loc_id: toLocID,
      description: description || null,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        product_id: item.product_id,
        do_detail_id: item.do_detail_id,
        qty: parseFloat(item.qty),
        unit_id: item.unit_id,
      })),
    };
    try {
      if (isAdd) {
        const result = await postStockTransfer(payload, refreshAccessToken);
        setSTID(result.data.st_id);
      } else {
        await putStockTransferById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/stock-transfer");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/stock-transfer/add");
        }
        resetForm([setSTID, setDescription], form);
        setDate(getTodayDate());
        setListItem([]);
        setDOID("");
        setAppliedDOID("");
        setCheckedDOItems({});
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
            ? "Add New Stock Transfer"
            : isEdit
              ? "Edit Stock Transfer"
              : "View Stock Transfer"
        }
        onEdit={
          isView
            ? () =>
                navigate(
                  `/transactions/stock-transfer/edit/${encodeURIComponent(id)}`,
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
                value={STID}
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
              {(isAdd || isEdit) && (
                <ReferenceBar
                  label="Delivery Order"
                  toggleModalId="modalInfo"
                />
              )}
              {appliedDOID && (
                <InputGroup
                  label="Delivery Order No."
                  value={appliedDOID}
                  disabled
                />
              )}
            </div>
            <div className="col-md-6">
              <SelectGroup
                label="From (Location)"
                value={fromLocID}
                disabled
                options={locationOptions}
              />
              <SelectGroup
                label="To (Location)"
                value={toLocID}
                disabled
                options={locationOptions}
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
        <FormTransactionContainer title="Detail" mode={mode}>
          <div className="mt-0">
            <div className="mb-3 fw-bold text-secondary">
              <h6>Stock Transfer List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Qty",
                "Unit",
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "qty",
                "unit_id",
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Pilih referensi Delivery Order terlebih dahulu"
              actionCell={(col, item, index) => {
                if (col === "full_description") {
                  return item.full_description || "-";
                }
                if (col === "unit_id") {
                  return getUnitName(item.unit_id);
                }
                if (col === "qty") {
                  return editIndex === index ? (
                    <InputGroup
                      type="number"
                      value={item.qty}
                      onChange={(event) =>
                        editItemHandler(index, "qty", event.target.value)
                      }
                      isTable
                    />
                  ) : (
                    parseFloat(item.qty)
                  );
                }
                if (col === "actions") {
                  return (
                    <div className="d-flex justify-content-center gap-1">
                      {editIndex === index ? (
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
                return item[col] || "-";
              }}
              numericColumns={["qty", "do_total_qty"]}
            />
          </div>
        </FormTransactionContainer>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/stock-transfer")}
        />
      </form>
      <ReferenceDataInfo
        modalId="modalInfo"
        title="Delivery Order"
        value={DOID}
        onChange={DOChangeHandler}
        dropdownOptions={deliveryOrderOptions}
        onApply={applyDOHandler}
        dataItems={DOItems}
        checkedItems={checkedDOItems}
        onToggleCheck={toggleCheckDOHandler}
        columns={columnsDO}
        tableHeaders={headersDO}
      />
    </div>
  );
}

export default STForm;
