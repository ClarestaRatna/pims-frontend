import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import {
  getLocations,
  getProducts,
  getSuppliers,
  getUnits,
  getPOAvailableItemsForGR,
  getPurchaseOrders,
  getGoodsReceiptById,
  postGoodsReceipt,
  putGoodsReceiptById,
  getUnitConversion,
} from "../../../utils/api";
import useFetchOptions from "../../../hooks/useFetchOptions";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import useResetForm from "../../../hooks/useResetForm";
import ReferenceDataInfo from "../../../components/ui/transactions/ReferenceDataInfo";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import { FaTrash } from "react-icons/fa";

const headersPO = [
  "Category",
  "No.",
  "Product",
  "Product Supplier Name",
  "Qty",
  "Unit",
  "Base Unit Qty",
  "Item Weight",
  "Price",
  "Subtotal",
  "Description",
  "Action",
];
const columnsPO = [
  "category_name",
  "product_id",
  "product_name",
  "supplier_product_name",
  "remaining_qty",
  "unit_name",
  "base_unit_qty",
  "item_weight",
  "price",
  "subtotal",
  "description",
];

function GRForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const resetForm = useResetForm();
  // State Determine TYPE INT or JNJ
  const [grType, setGrType] = React.useState("JNJ");
  const isINT = grType === "INT";
  // State Header
  const [GRID, , setGRID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [supplierID, setSupplierID] = React.useState("");
  const [supplierName, , setSupplierName] = useInput("");
  const [locationID, setLocation] = React.useState("");
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State PO Reference
  const [POID, POChangeHandler, setPOID] = useInput("");
  const [POItems, setPOItems] = React.useState([]);
  const [checkedPOItems, setCheckedPOItems] = React.useState({});
  const [POOptions, setPOOptions] = React.useState([]);
  // State List UI
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [productData, setProductData] = React.useState([]);
  // Opsi Dropdown
  const supplierParams = React.useMemo(() => ({ active_only: true }), []);
  const locationParams = React.useMemo(() => ({ active_only: true }), []);
  const supplierOptions = useFetchOptions(
    getSuppliers,
    "supplier_id",
    "supplier_name",
    true,
    refreshAccessToken,
    "suppliers",
    supplierParams,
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

  // perhitungan total weight (sum(received_weight))
  const totalWeight = React.useMemo(
    () =>
      listItem.reduce(
        (sum, item) => sum + (parseFloat(item.received_weight) || 0),
        0,
      ),
    [listItem],
  );

  // fetch product data
  React.useEffect(() => {
    const fetch = async () => {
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
    fetch();
  }, [refreshAccessToken]);

  // saat halaman di-load, location auto terpilih JNJ
  React.useEffect(() => {
    if (locationOptions.length > 0 && !locationID && isAdd) {
      const jnjLocation = locationOptions.find((opt) =>
        opt.label.includes("JNJ"),
      );
      if (jnjLocation) {
        setTimeout(() => {
          setLocation(jnjLocation.value);
          setGrType("JNJ");
        }, 0);
      }
    }
  }, [locationOptions, locationID, isAdd]);

  // fetch PO by supplier
  React.useEffect(() => {
    const fetchPOs = async () => {
      if (!supplierID) {
        setPOOptions([]);
        return;
      }
      try {
        const result = await getPurchaseOrders(
          {
            supplier_id: supplierID,
          },
          refreshAccessToken,
        );
        setPOOptions(
          (result || [])
            .filter(
              (po) =>
                po.po_status === "open" ||
                po.po_status === "partially received",
            )
            .map((po) => ({
              value: po.po_id,
              label: po.po_id,
            })),
        );
      } catch (error) {
        console.error("Gagal mengambil PO: ", error.message);
        setPOOptions([]);
      }
    };
    fetchPOs();
  }, [supplierID, refreshAccessToken]);

  // Fetch PO items saat POID berubah
  React.useEffect(() => {
    const fetchPOItems = async () => {
      if (!POID) {
        setPOItems([]);
        return;
      }
      try {
        const result = await getPOAvailableItemsForGR(POID, refreshAccessToken);
        setPOItems(result.data.items || []);
        setCheckedPOItems({});
      } catch (error) {
        console.error(error.message);
        setPOItems([]);
      }
    };
    fetchPOItems();
  }, [POID, refreshAccessToken]);

  // Fetch GR untuk edit/view
  React.useEffect(() => {
    if (!(isEdit || isView) || !id || !productData.length) {
      return;
    }
    const fetchGR = async () => {
      try {
        setLoading(true);
        const result = await getGoodsReceiptById(id, refreshAccessToken);
        const gr = result.data.goodsReceipt;
        setGRID(gr.gr_id);
        setDate(gr.gr_date?.split("T")[0] || "");
        setSupplierID(gr.supplier_id);
        setSupplierName(gr.supplier_name || "");
        setLocation(gr.location_id);
        setDescription(gr.description || "");
        const isINTLocation = gr.location_name?.includes("INT");
        setGrType(isINTLocation ? "INT" : "JNJ");

        const rawDetails = gr.details || [];
        const validUnitsForINT = {};
        // untuk mengambil daftar unit konversi valid untuk GR mode INT
        if (isINTLocation) {
          // buang duplikat product
          const uniqueProductIds = [
            ...new Set(rawDetails.map((item) => item.product_id)),
          ];
          // fetch konversi untuk tiap produk secara paralel (Promise.all)
          await Promise.all(
            uniqueProductIds.map(async (pid) => {
              try {
                const convResult = await getUnitConversion(
                  pid,
                  refreshAccessToken,
                );
                const conversionIds = (convResult.data.conversions || []).map(
                  (c) => c.unit_id,
                );
                const selectedProduct = productData.find(
                  (p) => p.product_id === pid,
                );
                const baseUnitId = selectedProduct?.unit_id;
                const combinedIds = baseUnitId
                  ? [baseUnitId, ...conversionIds]
                  : conversionIds;
                validUnitsForINT[pid] = [...new Set(combinedIds)];
              } catch (err) {
                console.error("Gagal mengambil konversi unit:", err.message);
              }
            }),
          );
        }
        const mappedDetails = rawDetails.map((item) => {
          const selectedProduct = productData.find(
            (p) => p.product_id === item.product_id,
          );
          return {
            // nama dari FE (yg disimpan ke listItem) : dari field JSON di json_build_object
            category_id: item.category_name,
            product_id: item.product_id,
            full_description: item.product_name,
            qty: parseFloat(item.qty),
            ball_qty: parseFloat(item.ball_qty) || 0,
            qty_per_ball: parseFloat(item.qty_per_ball) || 0,
            unit_id: item.unit_id,
            received_weight: parseFloat(item.received_weight),
            po_id: item.po_id || null,
            po_detail_id: item.po_detail_id || null,
            po_remaining_qty: item.po_id
              ? parseFloat(item.po_remaining_qty)
              : parseFloat(item.qty),
            is_referenced_by_iv: item.is_referenced_by_iv || false,
            base_unit_qty_calculated: parseFloat(item.qty),
            weight_per_base_unit:
              parseFloat(selectedProduct?.weight_per_base_unit) || 0,
            validUnits: validUnitsForINT[item.product_id] || [],
          };
        });
        setListItem(mappedDetails);
      } catch (error) {
        console.error("Gagal mengambil data GR:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchGR();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData]);

  // Handlers
  // location auto terpilih JNJ
  const locationChangeHandler = (event) => {
    const value = event.target.value;
    setLocation(value);
    const selectedLocation = locationOptions.find((opt) => opt.value === value);
    const locationName = selectedLocation?.label || "";
    setGrType(locationName.includes("INT") ? "INT" : "JNJ");
  };
  // referensi PO tereset saat supplier berubah
  const supplierChangeHandler = (e) => {
    setSupplierID(e.target.value);
    setPOID("");
    setListItem([]);
    setCheckedPOItems({});
  };

  const toggleCheckPOHandler = (po_detail_id) => {
    setCheckedPOItems((prev) => ({
      ...prev,
      [po_detail_id]: !prev[po_detail_id],
    }));
  };

  const applyPOHandler = async () => {
    const selectedItems = POItems.filter(
      (item) => checkedPOItems[item.po_detail_id] === true,
    );
    if (selectedItems.length === 0) {
      alertError("Wajib pilih minimal satu item!");
      return;
    }
    const newItemsRaw = selectedItems.filter((item) =>
      listItem.every((old) => old.po_detail_id !== item.po_detail_id),
    );
    const newItems = await Promise.all(
      newItemsRaw.map(async (item) => {
        const selectedProduct = productData.find(
          (p) => p.product_id === item.product_id,
        );
        const weightPerBaseUnit =
          parseFloat(selectedProduct?.weight_per_base_unit) || 0;
        const qty = parseFloat(item.remaining_qty);
        if (isINT) {
          // ambil daftar unit valid utk produk ini (base unit + semua konversinya)
          let validUnits = [];
          try {
            const convResult = await getUnitConversion(
              item.product_id,
              refreshAccessToken,
            );
            const conversionIds = (convResult.data.conversions || []).map(
              (c) => c.unit_id,
            );
            const baseUnitId = selectedProduct?.unit_id;
            const combinedIds = baseUnitId
              ? [baseUnitId, ...conversionIds]
              : conversionIds;
            validUnits = [...new Set(combinedIds)];
          } catch (error) {
            console.error("Gagal mengambil konversi unit:", error.message);
          }
          return {
            category_id: item.category_name,
            product_id: item.product_id,
            full_description: item.product_name,
            qty: 0,
            ball_qty: 0,
            qty_per_ball: 0,
            unit_id: "",
            received_weight: 0,
            po_id: POID,
            po_detail_id: item.po_detail_id,
            po_date: item.po_date,
            po_remaining_qty: qty,
            weight_per_base_unit: weightPerBaseUnit,
            validUnits,
          };
        } else {
          return {
            category_id: item.category_name,
            product_id: item.product_id,
            full_description: item.product_name,
            qty: qty,
            ball_qty: 0,
            qty_per_ball: 0,
            unit_id: selectedProduct?.unit_id || item.base_unit_id,
            received_weight: qty * weightPerBaseUnit,
            po_id: POID,
            po_detail_id: item.po_detail_id,
            po_date: item.po_date,
            po_remaining_qty: qty,
            weight_per_base_unit: weightPerBaseUnit,
          };
        }
      }),
    );
    setListItem((prev) => [...prev, ...newItems]);
    setCheckedPOItems({});
    alertSuccess(`${selectedItems.length} item berhasil ditambahkan`);
  };

  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));

  const editItemHandler = async (index, field, value) => {
    const updated = [...listItem];
    updated[index] = { ...updated[index], [field]: value };
    const item = updated[index];
    // ball qty, qty per ball, dan unit bisa diedit
    if (isINT) {
      const ballQty =
        parseFloat(field === "ball_qty" ? value : item.ball_qty) || 0;
      const qtyPerBall =
        parseFloat(field === "qty_per_ball" ? value : item.qty_per_ball) || 0;
      const unitId = field === "unit_id" ? value : item.unit_id;
      // total qty = ball_qty * qty_per_ball
      updated[index].qty = ballQty * qtyPerBall;
      // kalkulasi base_unit_qty untuk received_weight
      if (unitId) {
        try {
          const convResult = await getUnitConversion(
            item.product_id,
            refreshAccessToken,
          );
          const conversions = convResult.data.conversions || [];
          const conv = conversions.find(
            (conversion) => conversion.unit_id === unitId,
          );
          const conversionFactor = conv ? parseFloat(conv.volume) : 1;
          const baseUnitQty = ballQty * qtyPerBall * conversionFactor;
          const weightPerBaseUnit = parseFloat(item.weight_per_base_unit) || 0;
          updated[index].received_weight = baseUnitQty * weightPerBaseUnit;
          updated[index].base_unit_qty_calculated = baseUnitQty;
        } catch (err) {
          console.error("Gagal fetch konversi:", err.message);
        }
      }
    }
    // GR JNJ: validasi maksimum qty diperbolehkan untuk diinput dan perhitungan received_weight
    if (!isINT && field === "qty") {
      const parsedQty = parseFloat(value);
      if (value !== "" && (isNaN(parsedQty) || parsedQty <= 0)) {
        alertError("Qty harus lebih dari 0!");
        return;
      }
      if (parsedQty > parseFloat(item.po_remaining_qty)) {
        alertError(
          `Qty tidak boleh melebihi ${parseFloat(item.po_remaining_qty)}!`,
        );
        return;
      }
      // kalkulasi ulang received_weight
      const weightPerBaseUnit = parseFloat(item.weight_per_base_unit) || 0;
      updated[index].received_weight = parsedQty * weightPerBaseUnit;
    }

    setListItem(updated);
  };

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    if (listItem.length === 0) {
      alertError("Daftar item tidak boleh kosong!");
      return;
    }

    // validasi INT: ball_qty, qty_per_ball, unit wajib diisi
    if (isINT) {
      for (const item of listItem) {
        if (!item.ball_qty || parseFloat(item.ball_qty) <= 0) {
          alertError(`Qty Ball wajib diisi untuk produk ${item.product_id}!`);
          return;
        }
        if (!item.qty_per_ball || parseFloat(item.qty_per_ball) <= 0) {
          alertError(
            `Qty per Ball wajib diisi untuk produk ${item.product_id}!`,
          );
          return;
        }
        if (!item.unit_id) {
          alertError(`Unit wajib diisi untuk produk ${item.product_id}!`);
          return;
        }
      }
    }
    // validasi: gr_date tidak boleh lebih awal dari po_date manapun yang direferensikan
    const poDatesReferenced = listItem
      .filter((item) => item.po_id && item.po_date)
      .map((item) => item.po_date);
    if (poDatesReferenced.length > 0) {
      const maxPODate = poDatesReferenced.reduce((max, poDate) =>
        poDate > max ? poDate : max,
      );
      if (date < maxPODate) {
        alertError(
          `Tanggal GR tidak boleh lebih awal dari tanggal PO yang direferensikan (${maxPODate})`,
        );
        return;
      }
    }
    const username = user?.username || user?.name || "";
    const payload = {
      gr_date: date,
      supplier_id: supplierID,
      location_id: locationID,
      total_weight: totalWeight,
      description: description || null,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        po_id: item.po_id || null,
        po_detail_id: item.po_detail_id || null,
        product_id: item.product_id,
        qty: isINT
          ? parseFloat(item.base_unit_qty_calculated) || 0 // base unit qty untuk INT
          : parseFloat(item.qty), // sudah base unit untuk JNJ
        ball_qty: isINT ? parseFloat(item.ball_qty) || null : null,
        qty_per_ball: isINT ? parseFloat(item.qty_per_ball) || null : null,
        unit_id: item.unit_id,
        received_weight: parseFloat(item.received_weight) || 0,
      })),
    };
    try {
      if (isAdd) {
        const result = await postGoodsReceipt(payload, refreshAccessToken);
        setGRID(result.data.gr_id);
      } else {
        await putGoodsReceiptById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/goods-receipt");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/goods-receipt/add");
        }
        resetForm([setGRID, setDescription], form);
        setDate(getTodayDate());
        setSupplierID("");
        setLocation("");
        setGrType("JNJ");
        setListItem([]);
        setPOID("");
        setCheckedPOItems({});
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const userRole = user !== null ? user.role : "";
  const canEdit = userRole !== "purchasing";
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? `Add New Goods Receipt (${grType})`
            : isEdit
              ? "Edit Goods Receipt"
              : "View Goods Receipt"
        }
        onEdit={
          isView && canEdit
            ? () =>
                navigate(
                  `/transactions/goods-receipt/edit/${encodeURIComponent(id)}`,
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
                value={GRID}
                placeholder={isAdd ? "Auto generated" : ""}
                disabled={true}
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
                  label="Supplier No. - Name"
                  value={`${supplierID} - ${supplierName}`}
                  disabled
                />
              ) : (
                <SelectGroup
                  label="Supplier No. - Name"
                  value={supplierID}
                  onChange={supplierChangeHandler}
                  disabled={isEdit}
                  required
                  options={supplierOptions}
                />
              )}
              <SelectGroup
                label="Location"
                value={locationID}
                onChange={locationChangeHandler}
                options={locationOptions}
                required
                disabled={isEdit || isView}
              />
            </div>
            <div className="col-md-6">
              <InputGroup
                label="Total Weight (kg)"
                value={totalWeight.toFixed(2)}
                disabled={true}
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
        <FormTransactionContainer mode={mode} title="Detail">
          {(isAdd || isEdit) && (
            <ReferenceBar label="Purchase Order" toggleModalId="modalPORef" />
          )}
          <div className={isAdd || isEdit ? "mt-4" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Goods Receipt List</h6>
            </div>
            <TransactionDataTable
              headers={
                isINT
                  ? [
                      "Category",
                      "No.",
                      "Product",
                      "Qty Ball",
                      "Qty per Ball",
                      "Total Qty",
                      "Unit",
                      ...(isAdd || isEdit ? ["Received Weight"] : []),
                      "Purchase Order No.",
                      ...(isAdd || isEdit ? ["Actions"] : []),
                    ]
                  : [
                      "Category",
                      "No.",
                      "Product",
                      "Qty",
                      "Unit",
                      ...(isAdd || isEdit ? ["Received Weight"] : []),
                      "Purchase Order No.",
                      ...(isAdd || isEdit ? ["Actions"] : []),
                    ]
              }
              columns={
                isINT
                  ? [
                      "category_id",
                      "product_id",
                      "full_description",
                      "ball_qty",
                      "qty_per_ball",
                      "qty",
                      "unit_id",
                      ...(isAdd || isEdit ? ["received_weight"] : []),
                      "po_id",
                      ...(isAdd || isEdit ? ["actions"] : []),
                    ]
                  : [
                      "category_id",
                      "product_id",
                      "full_description",
                      "qty",
                      "unit_id",
                      ...(isAdd || isEdit ? ["received_weight"] : []),
                      "po_id",
                      ...(isAdd || isEdit ? ["actions"] : []),
                    ]
              }
              dataItems={listItem}
              message="Pilih referensi Purchase Order terlebih dahulu"
              actionCell={(col, item, index) => {
                const isLocked = item.is_referenced_by_iv === true;
                if (col === "full_description")
                  return item.full_description || "-";
                if (col === "po_id") return item.po_id || "-";
                if (col === "qty_per_ball")
                  return (isAdd || isEdit) && !isLocked ? (
                    <InputGroup
                      type="number"
                      value={item.qty_per_ball}
                      onChange={(e) =>
                        editItemHandler(index, "qty_per_ball", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    parseFloat(item.qty_per_ball)?.toFixed(2) || "-"
                  );
                if (col === "received_weight")
                  return parseFloat(item.received_weight)?.toFixed(2) || "-";
                if (col === "unit_id") {
                  return (isAdd || isEdit) && !isLocked && isINT ? (
                    <SelectGroup
                      value={item.unit_id}
                      onChange={(e) =>
                        editItemHandler(index, "unit_id", e.target.value)
                      }
                      options={
                        item.validUnits && item.validUnits.length > 0
                          ? item.validUnits.map((uid) => ({
                              value: uid,
                              label: getUnitName(uid),
                            }))
                          : unitOptions
                      }
                      isTable
                    />
                  ) : (
                    getUnitName(item.unit_id)
                  );
                }
                if (col === "qty") {
                  return (isAdd || isEdit) && !isINT && !isLocked ? (
                    <InputGroup
                      type="number"
                      value={item.qty}
                      onChange={(e) =>
                        editItemHandler(index, "qty", e.target.value)
                      }
                      isTable
                    />
                  ) : isINT ? (
                    parseFloat(item.ball_qty) * parseFloat(item.qty_per_ball) ||
                    "-"
                  ) : (
                    parseFloat(item.qty) || "-"
                  );
                }
                if (col === "ball_qty") {
                  return (isAdd || isEdit) && !isLocked ? (
                    <InputGroup
                      type="number"
                      value={item.ball_qty}
                      onChange={(e) =>
                        editItemHandler(index, "ball_qty", e.target.value)
                      }
                      isTable
                    />
                  ) : (
                    parseFloat(item.ball_qty)
                  );
                }
                if (col === "actions") {
                  if (isLocked) {
                    return (
                      <span className="text-secondary small">Terkunci</span>
                    );
                  }
                  return (
                    <button
                      type="button"
                      onClick={() => deleteItemHandler(index)}
                      className="btn btn-outline-danger btn-sm"
                    >
                      <FaTrash />
                    </button>
                  );
                }
                return item[col] ?? "-";
              }}
              numericColumns={[
                "ball_qty",
                "qty_per_ball",
                "qty",
                "received_weight",
              ]}
            />
          </div>
        </FormTransactionContainer>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/goods-receipt")}
        />
      </form>
      <ReferenceDataInfo
        modalId="modalPORef"
        title="Purchase Order"
        value={POID}
        onChange={POChangeHandler}
        dropdownOptions={POOptions}
        onApply={applyPOHandler}
        dataItems={POItems}
        checkedItems={checkedPOItems}
        onToggleCheck={toggleCheckPOHandler}
        columns={columnsPO}
        tableHeaders={headersPO}
      />
    </div>
  );
}

export default GRForm;
