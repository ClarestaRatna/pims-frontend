import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import useFetchOptions from "../../../hooks/useFetchOptions";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import ReferenceDataInfo from "../../../components/ui/transactions/ReferenceDataInfo";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import { FaCheck, FaPen, FaPlus, FaTrash } from "react-icons/fa";
import {
  getSuppliers,
  getGoodsReceiptsBySupplier,
  getGRItemsForIV,
  getInvoiceVerificationById,
  postInvoiceVerification,
  postFreight,
  getAvailableFreightsBySupplier,
} from "../../../utils/api";
import FormFooter from "../../../components/ui/FormFooter";

const taxRate = 0.11;
const rupiah = (val) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2 }).format(val || 0);

function IVForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  // State Header
  const [IVID, , setIVID] = useInput("");
  const [invoiceNo, invoiceNoChangeHandler, setInvoiceNo] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [supplierID, supplierChangeHandler, setSupplierID] = useInput("");
  const [supplierName, , setSupplierName] = useInput("");
  const [rounding, roundingChangeHandler, setRounding] = useInput(
    "",
    false,
    true,
  );
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  const [includeTax, setIncludeTax] = React.useState(false);
  const [discount, discountChangeHandler, setDiscount] = useInput(
    "",
    false,
    true,
  );
  const [freightInput, freightInputChangeHandler, setFreightInput] = useInput(
    "",
    false,
    true,
  );
  // State GR Reference
  const [GRID, GRChangeHandler, setGRID] = useInput("");
  const [GRItems, setGRItems] = React.useState([]);
  const [checkedGRItems, setCheckedGRItems] = React.useState({});
  const [grOptions, setGROptions] = React.useState([]);
  // tabel referensi GR di modal: kolom berbeda tergantung tipe lokasi GR (INT vs JNJ)
  const isGRInt = !!GRItems[0]?.location_name?.includes("INT");
  const headersGR = isGRInt
    ? [
        "Category",
        "No.",
        "Product",
        "Qty Ball",
        "Qty per Ball",
        "Qty",
        "Unit",
        "Action",
      ]
    : ["Category", "No.", "Product", "Qty", "Unit", "Action"];
  const columnsGR = isGRInt
    ? [
        "category_name",
        "product_id",
        "product_name",
        "ball_qty",
        "qty_per_ball",
        "qty",
        "unit_name",
      ]
    : ["category_name", "product_id", "product_name", "qty", "unit_name"];
  // State List Detail Data dan Loading
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  // State Freight di Modal (GR mode)
  const [freightModal, setFreightModal] = React.useState(false);
  const [
    freightSupplierID,
    freightSupplierChangeHandler,
    setFreightSupplierID,
  ] = useInput("");
  const [freightDate, freightDateChangeHandler, setFreightDate] =
    useInput(getTodayDate());
  const [freightDesc, freightDescChangeHandler, setFreightDesc] = useInput("");
  const [addedFreightInfo, setAddedFreightInfo] = React.useState(null);
  // State Freight Reference (freight mode)
  const [availableFreights, setAvailableFreights] = React.useState([]);
  const [selectedFreight, setSelectedFreight] = React.useState(null);
  const [selectedFreightId, setSelectedFreightId] = React.useState("");
  const [
    freightInvoicePrice,
    freightInvoicePriceChangeHandler,
    setFreightInvoicePrice,
  ] = useInput("", false, true);
  // State Freight unutk mode View
  const [freightNoView, setFreightNoView] = React.useState("");
  const [freightTotalView, setFreightTotalView] = React.useState(0);
  // tooltip deskripsi freight
  const [freightDescriptionView, setFreightDescriptionView] =
    React.useState("");

  const [editIndex, setEditIndex] = React.useState(null);

  // State Reference
  const [IVType, setIVType] = React.useState("gr");
  const isGRMode = IVType === "gr";
  const isFreightMode = IVType === "freight";

  // Opsi Dropdown
  const supplierParams = React.useMemo(() => ({ active_only: true }), []);
  const supplierOptions = useFetchOptions(
    getSuppliers,
    "supplier_id",
    "supplier_name",
    true,
    refreshAccessToken,
    "suppliers",
    supplierParams,
  );

  // auto fill supplier name saat supplier ID berubah
  React.useEffect(() => {
    if (supplierID && supplierOptions.length) {
      const found = supplierOptions.find((opt) => opt.value === supplierID);
      setSupplierName(found?.label || "");
    }
  }, [supplierID, supplierOptions, setSupplierName]);

  // Perhitungan otomatis untuk summary
  const subtotalInvoice = React.useMemo(() => {
    if (isFreightMode) {
      return parseFloat(freightInvoicePrice) || 0;
    }
    return listItem.reduce(
      (sum, item) => sum + (parseFloat(item.invoice_amount) || 0),
      0,
    );
  }, [freightInvoicePrice, listItem, isFreightMode]);
  const discountValue = parseFloat(discount) || 0;
  const taxValue = includeTax ? (subtotalInvoice - discountValue) * taxRate : 0;
  // total tagihan dari supplier
  const totalInvoice = subtotalInvoice - discountValue + taxValue;
  const totalFreight = parseFloat(freightInput) || 0;
  const roundingValue = parseFloat(rounding) || 0;

  // reset state saat pergantian mode
  const switchIVType = (newType) => {
    setIVType(newType);
    setListItem([]);
    setGRID("");
    setCheckedGRItems({});
    setSelectedFreightId("");
    setSelectedFreight(null);
    setFreightInvoicePrice("");
    setAddedFreightInfo(null);
  };

  // fetch freight items untuk mode freight dan supplier berubah
  React.useEffect(() => {
    const fetchFreights = async () => {
      if (IVType !== "freight" || !supplierID) {
        return setAvailableFreights([]);
      }
      try {
        const result = await getAvailableFreightsBySupplier(
          supplierID,
          refreshAccessToken,
        );
        setAvailableFreights(result.data.freights || []);
      } catch (error) {
        console.error("Gagal mengambil data freight: " + error.message);
        setAvailableFreights([]);
      }
    };
    fetchFreights();
  }, [IVType, refreshAccessToken, supplierID]);

  // fetch GR by supplier
  React.useEffect(() => {
    const fetchGRs = async () => {
      if (!supplierID) {
        setGROptions([]);
        return;
      }
      try {
        const result = await getGoodsReceiptsBySupplier(
          supplierID,
          refreshAccessToken,
        );
        setGROptions(
          (result || []).map((gr) => ({
            value: gr.gr_id,
            label: gr.gr_id,
          })),
        );
      } catch (error) {
        console.error(error.message);
        setGROptions([]);
      }
    };
    fetchGRs();
  }, [supplierID, refreshAccessToken]);

  // fetch GR items saat GRID berubah di pop-up
  React.useEffect(() => {
    const fetchGRItems = async () => {
      if (!GRID) {
        setGRItems([]);
        return;
      }
      try {
        const result = await getGRItemsForIV(GRID, refreshAccessToken);
        setGRItems(result.data.items || []);
        setCheckedGRItems({});
      } catch (error) {
        console.error(error.message);
        setGRItems([]);
      }
    };
    fetchGRItems();
  }, [GRID, refreshAccessToken]);

  // fetch IV untuk view
  React.useEffect(() => {
    if (!isView || !id) {
      return;
    }
    const fetchIV = async () => {
      try {
        setLoading(true);
        const result = await getInvoiceVerificationById(id, refreshAccessToken);
        const iv = result.data.invoiceVerification;
        setIVID(iv.iv_id);
        setInvoiceNo(iv.invoice_no);
        setDate(iv.posting_date?.split("T")[0] || "");
        setSupplierID(iv.supplier_id);
        setSupplierName(iv.supplier_name || "");
        setDescription(iv.description || "");
        setIncludeTax(iv.include_tax || false);
        setDiscount(iv.discount?.toString() || "0");
        setRounding(iv.rounding_value?.toString() || "0");
        const mappedDetails = (iv.details || [])
          .filter((item) => item.product_id)
          .map((item) => ({
            gr_id: item.gr_id,
            category_name: item.category_name,
            product_id: item.product_id,
            product_name: item.product_name,
            unit_id: item.unit_id,
            unit_name: item.unit_name,
            qty: parseFloat(item.qty),
            invoice_qty: parseFloat(item.invoice_qty),
            price: parseFloat(item.price) || 0,
            has_po_price: !!item.price && parseFloat(item.price) > 0,
            invoice_price: parseFloat(item.invoice_price),
            amount: parseFloat(item.amount) || 0,
            invoice_amount: parseFloat(item.invoice_amount),
          }));
        if (mappedDetails.length > 0) {
          // gr mode
          setIVType("gr");
          setFreightInput(iv.total_freight?.toString() || "0");
          setListItem(mappedDetails);
          setFreightNoView(iv.freight_note || "");
        } else if (iv.freight_id) {
          // freight mode
          setIVType("freight");
          setFreightNoView(iv.freight_id);
          setFreightDescriptionView(iv.freight_description || "");
          setFreightTotalView(parseFloat(iv.freight_total) || 0);
          setFreightInvoicePrice(iv.subtotal_invoice?.toString() || "0");
        }
      } catch (error) {
        console.error("Gagal mengambil data IV:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchIV();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isView]);

  // Handlers
  const selectFreightHandler = (event) => {
    const freightId = event.target.value;
    setSelectedFreightId(freightId);
    const found = availableFreights.find(
      (freight) => freight.freight_id === freightId,
    );
    setSelectedFreight(found || null);
    setFreightInvoicePrice(found ? found.total.toString() : "");
  };
  const toggleCheckGRHandler = (gr_detail_id) => {
    setCheckedGRItems((prev) => ({
      ...prev,
      [gr_detail_id]: !prev[gr_detail_id],
    }));
  };

  const applyGRHandler = () => {
    const selectedItems = GRItems.filter(
      (item) => checkedGRItems[item.gr_detail_id] === true,
    );
    if (selectedItems.length === 0) {
      return alertError("Wajib pilih minimal satu item!");
    }
    setListItem((prev) => {
      const newItems = selectedItems
        .filter((item) =>
          prev.every((old) => old.gr_detail_id !== item.gr_detail_id),
        )
        .map((item) => {
          const hasPOPrice = !!item.price && parseFloat(item.price) > 0;
          const qty = parseFloat(item.qty);
          const price = parseFloat(item.price) || 0;
          const invoicePrice = price;
          return {
            gr_detail_id: item.gr_detail_id,
            gr_id: GRID,
            category_name: item.category_name,
            product_id: item.product_id,
            product_name: item.product_name,
            unit_id: item.unit_id,
            unit_name: item.unit_name,
            qty,
            invoice_qty: qty,
            price,
            has_po_price: hasPOPrice,
            invoice_price: invoicePrice,
            amount: qty * price,
            invoice_amount: qty * invoicePrice,
          };
        });
      return [...prev, ...newItems];
    });
    setCheckedGRItems({});
    alertSuccess(`${selectedItems.length} item berhasil ditambahkan`);
  };

  const editItemHandler = (index, field, value) => {
    const updated = [...listItem];
    updated[index] = { ...updated[index], [field]: value };
    const item = updated[index];
    if (field === "invoice_qty" || field === "invoice_price") {
      const invoiceQty =
        parseFloat(field === "invoice_qty" ? value : item.invoice_qty) || 0;
      const invoicePrice =
        parseFloat(field === "invoice_price" ? value : item.invoice_price) || 0;
      updated[index].invoice_amount = invoiceQty * invoicePrice;
    }
    if (field === "price") {
      updated[index].amount =
        (parseFloat(item.qty) || 0) * (parseFloat(value) || 0);
    }
    setListItem(updated);
  };

  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    if (!supplierID) {
      return alertError("Supplier wajib dipilih!");
    }
    if (!invoiceNo) {
      return alertError("Invoice No. wajib diisi!");
    }
    if (isGRMode && listItem.length === 0) {
      return alertError("Daftar item tidak boleh kosong!");
    }
    if (isFreightMode && !selectedFreightId) {
      return alertError("Freight wajib dipilih!");
    }
    if (
      isFreightMode &&
      (!freightInvoicePrice || parseFloat(freightInvoicePrice) <= 0)
    ) {
      return alertError("Invoice price wajib diisi!");
    }
    const username = user?.username || user?.name || "";
    const payload = {
      invoice_no: invoiceNo,
      posting_date: date,
      supplier_id: supplierID,
      description: description || null,
      include_tax: includeTax,
      tax_value: taxValue,
      discount: discountValue,
      subtotal_invoice: subtotalInvoice,
      total_invoice: totalInvoice,
      total_freight: totalFreight,
      rounding_value: roundingValue,
      freight_id: isFreightMode ? selectedFreightId : null,
      freight_note:
        isGRMode && addedFreightInfo
          ? `${addedFreightInfo.freight_id} - ${addedFreightInfo.description}`
          : null,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        gr_detail_id: item.gr_detail_id,
        gr_id: item.gr_id,
        product_id: item.product_id,
        unit_id: item.unit_id,
        qty: parseFloat(item.qty),
        invoice_qty: parseFloat(item.invoice_qty),
        price: parseFloat(item.price) || null,
        invoice_price: parseFloat(item.invoice_price),
        amount: parseFloat(item.amount) || null,
        invoice_amount: parseFloat(item.invoice_amount),
      })),
    };
    try {
      const result = await postInvoiceVerification(payload, refreshAccessToken);
      setIVID(result.data.iv_id);
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/invoice-verification");
      } else {
        await alertSuccess("Data berhasil disimpan");
        setIVID("");
        setInvoiceNo("");
        setSupplierID("");
        setSupplierName("");
        setDescription("");
        setDiscount("");
        setRounding("");
        setDate(getTodayDate());
        setListItem([]);
        setGRID("");
        setCheckedGRItems({});
        setIncludeTax(false);
        setFreightInput("");
        setSelectedFreightId("");
        setSelectedFreight(null);
        setFreightInvoicePrice("");
        setAddedFreightInfo(null);
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  // simpan freight dari mode GR (iv_id: null)
  const saveFreightHandler = async () => {
    if (addedFreightInfo) {
      return alertError("Freight sudah ditambahkan");
    }
    if (!freightSupplierID) {
      return alertError("Supplier pengangkutan wajib dipilih!");
    }
    if (!freightDesc) {
      return alertError("Deskripsi wajib diisi!");
    }
    if (totalFreight <= 0) {
      return alertError("Total Freight harus lebih dari 0!");
    }
    try {
      const result = await postFreight(
        {
          iv_id: null,
          supplier_id: freightSupplierID,
          date: freightDate,
          total: totalFreight,
          description: freightDesc,
        },
        refreshAccessToken,
      );
      setAddedFreightInfo({
        freight_id: result.data.freight_id,
        description: freightDesc,
      });
      alertSuccess("Freight berhasil disimpan");
      setFreightModal(false);
      setFreightSupplierID("");
      setFreightDesc("");
      setFreightDate(getTodayDate());
    } catch (error) {
      alertError("Gagal menyimpan Freight: " + error.message);
    }
  };

  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd ? "Add New Invoice Verification" : "View Invoice Verification"
        }
      />
      <form className="p-0 needs-validation" noValidate>
        <FormTransactionContainer title="Header" mode={mode}>
          <div className="row">
            <div className="col-md-6">
              <InputGroup
                label="No."
                value={IVID}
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
                  label="Supplier No. - Name"
                  value={`${supplierID} - ${supplierName}`}
                  disabled
                />
              ) : (
                <SelectGroup
                  label="Supplier No. - Name"
                  value={supplierID}
                  onChange={supplierChangeHandler}
                  required
                  options={supplierOptions}
                />
              )}
            </div>
            <div className="col-md-6">
              <InputGroup
                label="Invoice No."
                value={invoiceNo}
                onChange={invoiceNoChangeHandler}
                disabled={isView}
                required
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
          {isAdd && (
            <div className="mb-3">
              <label className="form-label fw-bold-secondary d-block">
                Reference From
              </label>
              <div className="form-check form-check-inline">
                <input
                  type="radio"
                  id="ivTypeGR"
                  name="ivType"
                  className="form-check-input"
                  checked={isGRMode}
                  onChange={() => switchIVType("gr")}
                />
                <label htmlFor="ivTypeGR" className="form-check-label">
                  Goods Receipt
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  type="radio"
                  id="ivTypeFreight"
                  name="ivType"
                  className="form-check-input"
                  checked={isFreightMode}
                  onChange={() => switchIVType("freight")}
                />
                <label htmlFor="ivTypeFreight" className="form-check-label">
                  Freight
                </label>
              </div>
            </div>
          )}
          {isAdd && isGRMode && (
            <ReferenceBar label="Goods Receipt" toggleModalId="modalGRRef" />
          )}
          {isAdd && isFreightMode && (
            <div className="mb-3">
              <SelectGroup
                label="Freight No."
                value={selectedFreightId}
                onChange={selectFreightHandler}
                options={availableFreights.map((freight) => ({
                  value: freight.freight_id,
                  label: `${freight.freight_id} - ${freight.description || "-"}`,
                }))}
                required
              />
            </div>
          )}

          <div className={isAdd ? "mt-4" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Invoice Verification List</h6>
            </div>
            {isGRMode ? (
              <TransactionDataTable
                headers={[
                  "GR No.",
                  "Category",
                  "No.",
                  "Product",
                  "Unit",
                  "Qty (GR)",
                  "Price (PO)",
                  "Amount",
                  "Invoice Qty",
                  "Invoice Price",
                  "Invoice Amount",
                  ...(isAdd ? ["Action"] : []),
                ]}
                columns={[
                  "gr_id",
                  "category_name",
                  "product_id",
                  "product_name",
                  "unit_id",
                  "qty",
                  "price",
                  "amount",
                  "invoice_qty",
                  "invoice_price",
                  "invoice_amount",
                  ...(isAdd ? ["actions"] : []),
                ]}
                dataItems={listItem}
                message="Pilih referensi Goods Receipt terlebih dahulu."
                actionCell={(col, item) => {
                  const index = listItem.findIndex(
                    (i) => i.gr_detail_id === item.gr_detail_id,
                  );

                  if (col === "unit_id") {
                    return item.unit_name || item.unit_id || "-";
                  }
                  if (col === "qty") {
                    return parseFloat(item.qty);
                  }
                  if (col === "amount") {
                    return rupiah(item.amount);
                  }
                  if (col === "invoice_amount") {
                    return rupiah(item.invoice_amount);
                  }
                  // Price (PO) — editable jika GR tanpa harga PO
                  if (col === "price") {
                    return editIndex === index && !item.has_po_price ? (
                      <InputGroup
                        type="number"
                        value={item.price}
                        onChange={(event) =>
                          editItemHandler(index, "price", event.target.value)
                        }
                        isTable
                      />
                    ) : (
                      rupiah(item.price)
                    );
                  }
                  if (col === "invoice_qty") {
                    return editIndex === index ? (
                      <InputGroup
                        type="number"
                        value={item.invoice_qty}
                        onChange={(event) =>
                          editItemHandler(
                            index,
                            "invoice_qty",
                            event.target.value,
                          )
                        }
                        isTable
                      />
                    ) : (
                      parseFloat(item.invoice_qty)
                    );
                  }
                  if (col === "invoice_price") {
                    return editIndex === index ? (
                      <InputGroup
                        type="number"
                        value={item.invoice_price}
                        onChange={(e) =>
                          editItemHandler(
                            index,
                            "invoice_price",
                            e.target.value,
                          )
                        }
                        isTable
                      />
                    ) : (
                      rupiah(item.invoice_price)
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
                  return item[col] ?? "-";
                }}
                numericColumns={[
                  "qty",
                  "price",
                  "amount",
                  "invoice_qty",
                  "invoice_price",
                  "invoice_amount",
                ]}
              />
            ) : (
              <div className="border rounded p-3 bg-white">
                {isAdd && !selectedFreight ? (
                  <p className="text-secondary mb-0">
                    Pilih Freight terlebih dahulu
                  </p>
                ) : (
                  <div className="row">
                    <div className="col-md-3">
                      <InputGroup
                        label="Freight No."
                        value={
                          isAdd ? selectedFreight?.freight_id : freightNoView
                        }
                        disabled
                      />
                    </div>
                    <div className="col-md-5">
                      <InputGroup
                        label="Description"
                        value={
                          isAdd
                            ? selectedFreight?.description || "-"
                            : freightDescriptionView || "-"
                        }
                        disabled
                      />
                    </div>
                    <div className="col-md-2">
                      <InputGroup
                        label="Total Freight"
                        value={rupiah(
                          isAdd ? selectedFreight?.total : freightTotalView,
                        )}
                        disabled
                      />
                    </div>
                    <div className="col-md-2">
                      {isAdd ? (
                        <InputGroup
                          label="Invoice Price"
                          type="number"
                          value={freightInvoicePrice}
                          onChange={freightInvoicePriceChangeHandler}
                          required
                        />
                      ) : (
                        <InputGroup
                          label="Invoice Price"
                          value={rupiah(freightInvoicePrice)}
                          disabled
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="mt-4 border rounded p-3 bg-white">
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-secondary">Subtotal (Invoice)</span>
              <span>Rp {rupiah(subtotalInvoice)}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
              <span className="text-secondary">Discount</span>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted">- Rp</span>
                {isAdd ? (
                  <input
                    type="number"
                    className="form-control form-control-sm text-end"
                    style={{ width: "150px" }}
                    value={discount}
                    onChange={discountChangeHandler}
                    min="0"
                  />
                ) : (
                  <span>{rupiah(discountValue)}</span>
                )}
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
              <span className="text-secondary">Tax</span>
              <div className="d-flex align-items-center gap-2">
                {isAdd && (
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
            <div className="d-flex justify-content-between py-2 border-bottom fw-bold">
              <span>Total Invoice</span>
              <span>Rp {rupiah(totalInvoice)}</span>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
              <span className="text-secondary">Rounding</span>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted">- Rp</span>
                {isAdd ? (
                  <input
                    type="number"
                    className="form-control form-control-sm text-end"
                    style={{ width: "150px" }}
                    value={rounding}
                    onChange={roundingChangeHandler}
                  />
                ) : (
                  <span>{rupiah(roundingValue)}</span>
                )}
              </div>
            </div>
            {isGRMode && (
              <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span className="text-secondary">Total Freight</span>
                  {!isAdd && freightNoView && (
                    <span className="text-secondary border p-2">
                      {freightNoView} {""}
                      {freightDescriptionView}
                    </span>
                  )}
                  {isAdd && !addedFreightInfo && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm rounded-circle p-0"
                      style={{
                        width: "22px",
                        height: "22px",
                        fontSize: "12px",
                      }}
                      onClick={() => setFreightModal(true)}
                    >
                      <FaPlus />
                    </button>
                  )}
                  {isAdd && addedFreightInfo && (
                    <span className="text-secondary border p-2">
                      {addedFreightInfo.freight_id} -{" "}
                      {addedFreightInfo.description}
                    </span>
                  )}
                </div>
                {isAdd ? (
                  <div className="d-flex align-items-center gap-2">
                    <span className="text-muted">Rp</span>
                    <input
                      type="number"
                      className="form-control form-control-sm text-end"
                      style={{ width: "150px" }}
                      value={freightInput}
                      onChange={freightInputChangeHandler}
                      min="0"
                    />
                  </div>
                ) : (
                  <span>Rp {rupiah(totalFreight)}</span>
                )}
              </div>
            )}
          </div>
        </FormTransactionContainer>

        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/invoice-verification")}
        />
      </form>

      {/* GR Reference Modal */}
      <ReferenceDataInfo
        modalId="modalGRRef"
        title="Goods Receipt"
        value={GRID}
        onChange={GRChangeHandler}
        dropdownOptions={grOptions}
        onApply={applyGRHandler}
        dataItems={GRItems}
        checkedItems={checkedGRItems}
        onToggleCheck={toggleCheckGRHandler}
        columns={columnsGR}
        tableHeaders={headersGR}
      />

      {/* Freight Modal (mode GR) - iv_id bernilai null */}
      {freightModal && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="fw-bold text-secondary">Add Freight</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setFreightModal(false)}
                />
              </div>
              <div className="modal-body">
                <SelectGroup
                  label="Supplier No. - Name"
                  value={freightSupplierID}
                  onChange={freightSupplierChangeHandler}
                  required
                  options={supplierOptions}
                />
                <InputGroup
                  label="Date"
                  type="date"
                  value={freightDate}
                  onChange={freightDateChangeHandler}
                  required
                />
                <InputGroup
                  label="Total Freight"
                  value={rupiah(totalFreight)}
                  disabled
                />
                <TextareaGroup
                  label="Description"
                  value={freightDesc}
                  onChange={freightDescChangeHandler}
                  required
                />
              </div>
              <div className="modal-footer justify-content-between">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={saveFreightHandler}
                >
                  Apply Selected Freight
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setFreightModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IVForm;
