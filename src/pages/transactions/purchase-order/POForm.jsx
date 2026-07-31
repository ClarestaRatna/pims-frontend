import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import getTodayDate from "../../../utils/getTodayDate";
import useFetchOptions from "../../../hooks/useFetchOptions";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import ReferenceDataInfo from "../../../components/ui/transactions/ReferenceDataInfo";
import useResetForm from "../../../hooks/useResetForm";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import { FaPen, FaCheck, FaTrash } from "react-icons/fa";
import getValidUnitsForProduct from "../../../utils/getValidUnitsForProducts";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import {
  getSuppliers,
  getProducts,
  getUnits,
  getPurchaseRequisitions,
  getPRAvailableItemsForPO,
  getPurchaseOrderById,
  postPurchaseOrder,
  putPurchaseOrderById,
} from "../../../utils/api";

const taxRate = 0.11;
const paymentOptions = [
  { value: "Cash", label: "Cash" },
  { value: "Credit", label: "Credit" },
  { value: "Transfer", label: "Transfer" },
];

const rupiah = (val) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2 }).format(val || 0);

const headersPR = [
  "Category",
  "No.",
  "Product",
  "Requested Qty",
  "Unit",
  "Action",
];
const columnsPR = [
  "category_name",
  "product_id",
  "product_name",
  "remaining_qty",
  "unit_name",
];

function POForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const resetForm = useResetForm();

  // State Header
  const [POID, , setPOID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [supplierID, supplierChangeHandler, setSupplierID] = useInput("");
  const [supplierName, , setSupplierName] = useInput("");
  const [
    expectedArrivalDate,
    expectedArrivalDateChangeHandler,
    setExpectedArrivalDate,
  ] = useInput("");
  const [paymentType, paymentTypeHandler, setPaymentType] = useInput("");
  const [includeTax, setIncludeTax] = React.useState(false);
  const [discount, discountChangeHandler, setDiscount] = useInput(
    "",
    false,
    true,
  );
  // State Detail
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  const [qty, qtyChangeHandler, setQty] = useInput("", false, true);
  const [unitID, unitChangeHandler, setUnitID] = useInput("");
  const [baseUnitQty, , setBaseUnitQty] = useInput("", false, true);
  const [itemWeight, , setItemWeight] = useInput("", false, true);
  const [price, priceChangeHandler, setPrice] = useInput("", false, true);
  const [description, , setDescription] = useInput("");
  // State List Referensi PR
  const [PRID, PRChangeHandler, setPRID] = useInput("");
  const [listItem, setListItem] = React.useState([]);
  const [PRItems, setPRItems] = React.useState([]);
  const [checkedPRItems, setCheckedPRItems] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  // State Edit dan Active Handling
  const [editIndex, setEditIndex] = React.useState(null);
  const [productData, setProductData] = React.useState([]); // menyimpan seluruh data produk aktif secara lengkap
  const [supplierData, setSupplierData] = React.useState([]); // menyimpan seluruh data pemasok aktif secara lengkap
  const [poStatus, setPOStatus] = React.useState("");
  const [filteredUnitOptions, setFilteredUnitOptions] = React.useState([]);

  // Opsi Dropdown
  const supplierParams = React.useMemo(() => ({ active_only: true }), []);
  const productParams = React.useMemo(() => ({ active_only: true }), []);
  const prParams = React.useMemo(() => ({ status: "pending" }), []);
  const supplierOptions = useFetchOptions(
    getSuppliers,
    "supplier_id",
    "supplier_name",
    true,
    refreshAccessToken,
    "suppliers",
    supplierParams,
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
  const prOptions = useFetchOptions(
    getPurchaseRequisitions,
    "pr_id",
    "pr_id",
    false,
    refreshAccessToken,
    "pr",
    prParams,
  );

  const getUnitName = (unitId) =>
    unitOptions.find((opt) => opt.value === unitId)?.label || unitId;

  // penjumalahan subtotal per line item
  const total = React.useMemo(
    () =>
      listItem.reduce((sum, item) => sum + (parseFloat(item.subtotal) || 0), 0),
    [listItem],
  );
  // penjumlahan item weight per line item
  const totalWeight = React.useMemo(
    () =>
      listItem.reduce(
        (sum, item) => sum + (parseFloat(item.item_weight) || 0),
        0,
      ),
    [listItem],
  );
  const taxValue = includeTax ? total * taxRate : 0;
  const grandTotal = total - (parseFloat(discount) || 0) + taxValue;
  // konversi
  const conversionFactor = React.useMemo(() => {
    const found = filteredUnitOptions.find((u) => u.value === unitID);
    return found?.conversion_factor ?? 1;
  }, [unitID, filteredUnitOptions]);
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
  // fetch supplier data
  React.useEffect(() => {
    const fetch = async () => {
      try {
        const result = await getSuppliers(
          { active_only: true },
          refreshAccessToken,
        );
        if (result.status === "success") {
          setSupplierData(result.data.suppliers);
        }
      } catch (error) {
        console.error(error.message);
      }
    };
    fetch();
  }, [refreshAccessToken]);
  // auto fill category saat product terpilih
  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || "");
    } else {
      setCategoryID("");
    }
  }, [productID, productData, setCategoryID]);
  // fetch unit konversi berdasarkan product terpilih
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
  // kalkulasi base unit qty dan item weight
  React.useEffect(() => {
    if (qty && conversionFactor) {
      const baseUnitQty = parseFloat(qty) * conversionFactor;
      setBaseUnitQty(baseUnitQty.toString());
      const selected = productData.find((p) => p.product_id === productID);
      const weightPerBaseUnit = parseFloat(selected?.weight_per_base_unit) || 0;
      setItemWeight((baseUnitQty * weightPerBaseUnit).toString());
    } else {
      setBaseUnitQty("");
      setItemWeight("");
    }
  }, [
    qty,
    conversionFactor,
    productID,
    productData,
    setBaseUnitQty,
    setItemWeight,
  ]);
  // ambil line item PR saat PRID berubah
  React.useEffect(() => {
    const fetchPRItems = async () => {
      if (!PRID) {
        setPRItems([]);
        return;
      }
      try {
        const result = await getPRAvailableItemsForPO(PRID, refreshAccessToken);
        const items = (result.data.items || []).map((item) => ({
          ...item,
          // remaining qty didapat dari qty_requested - fulfilled_qty/volume di BE
          remaining_qty: Math.round(parseFloat(item.remaining_qty) * 100) / 100,
        }));
        setPRItems(items);
        setCheckedPRItems({});
      } catch (err) {
        console.error(err.message);
        setPRItems([]);
      }
    };
    fetchPRItems();
  }, [PRID, refreshAccessToken]);
  // fetch PO untuk view/edit
  React.useEffect(() => {
    if (!(isEdit || isView) || !id || !productData.length) {
      return;
    }
    const fetchPO = async () => {
      try {
        setLoading(true);
        const result = await getPurchaseOrderById(id, refreshAccessToken);
        const po = result.data.purchaseOrder;
        setPOID(po.po_id);
        setDate(po.po_date?.split("T")[0] || "");
        setSupplierID(po.supplier_id);
        setSupplierName(po.supplier_name || "");
        setExpectedArrivalDate(po.expected_arrival_date?.split("T")[0] || "");
        setPaymentType(po.payment_type);
        setDiscount(po.discount?.toString() || "0");
        setIncludeTax(po.include_tax || false);
        setPOStatus(po.status || "");
        const mappedDetails = await Promise.all(
          (po.details || []).map(async (item) => {
            const validUnits = await getValidUnitsForProduct(
              item.product_id,
              productData,
              unitOptions,
              refreshAccessToken,
            );
            const cf =
              validUnits.find((u) => u.value === item.unit_id)
                ?.conversion_factor ?? 1;
            return {
              category_id: item.category_name,
              product_id: item.product_id,
              full_description: item.product_name,
              qty: parseFloat(item.order_qty),
              unit_id: item.unit_id,
              base_unit_qty: parseFloat(item.base_unit_qty),
              item_weight: parseFloat(item.item_weight),
              received_qty: parseFloat(item.received_qty),
              price: parseFloat(item.price),
              subtotal: parseFloat(item.subtotal),
              description: item.description || "",
              pr_id: item.pr_id || null,
              pr_remaining_qty: item.pr_remaining_qty || null,
              conversion_factor: cf,
              supplier_product_code: item.supplier_product_code || null,
              supplier_product_name: item.supplier_product_name || null,
              validUnits,
            };
          }),
        );
        setListItem(mappedDetails);
      } catch (err) {
        console.error("Gagal mengambil data PO:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPO();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData, unitOptions]);

  // Handlers
  const toggleCheckPRHandler = (productId) => {
    setCheckedPRItems((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };
  const applyPRHandler = async () => {
    // hanya apply line item yang memang tercentang
    const selectedItems = PRItems.filter(
      (item) => checkedPRItems[item.product_id] === true,
    );
    if (selectedItems.length === 0) {
      alertError("Wajib pilih minimal satu item!");
      return;
    }
    // cek duplikat, kalau produk dengan pr id sudah ada di tabel, dan user coba centang lagi, maka produk tidak menambah
    const filteredSelectedItems = selectedItems.filter((item) =>
      listItem.every(
        (old) => !(old.product_id === item.product_id && old.pr_id === PRID),
      ),
    );
    const newItems = await Promise.all(
      filteredSelectedItems.map(async (item) => {
        const selectedProduct = productData.find(
          (p) => p.product_id === item.product_id,
        );
        const weightPerBaseUnit =
          parseFloat(selectedProduct?.weight_per_base_unit) || 0;
        const validUnits = await getValidUnitsForProduct(
          item.product_id,
          productData,
          unitOptions,
          refreshAccessToken,
        );
        const qtyInUnit = parseFloat(item.remaining_qty);
        const conversionFactor =
          validUnits.find((unit) => unit.value === item.unit_id)
            ?.conversion_factor || 1;
        const baseUnitQty = qtyInUnit * conversionFactor;
        return {
          category_id: item.category_name,
          product_id: item.product_id,
          full_description: item.product_name,
          qty: qtyInUnit,
          unit_id: item.unit_id,
          base_unit_qty: baseUnitQty,
          item_weight: baseUnitQty * weightPerBaseUnit,
          price: 0,
          subtotal: 0,
          description: "",
          pr_id: PRID,
          pr_remaining_qty: item.remaining_qty,
          conversion_factor: conversionFactor,
          validUnits,
        };
      }),
    );
    setListItem((prev) => [...prev, ...newItems]);
    setCheckedPRItems({});
    alertSuccess(`${newItems.length} item berhasil ditambahkan`);
  };

  const exportPDFHandler = () => {
    const checkedMIF = listItem.filter(
      (item) => !item.supplier_product_code || !item.supplier_product_name,
    );
    if (checkedMIF.length > 0) {
      const missingMIFList = checkedMIF
        .map((list) => `${list.product_id} - ${list.full_description}`)
        .join(", ");
      return alertError(
        `Lengkapi Material Info Record untuk produk ${missingMIFList} atas supplier ini`,
      );
    }
    window.print();
  };

  const addItemHandler = () => {
    if (!productID || !qty || !unitID) {
      alertError("Product, Qty, dan Unit wajib diisi!");
      return;
    }
    if (parseFloat(qty) <= 0) {
      alertError("Qty harus lebih dari 0!");
      return;
    }
    if (price && parseFloat(price) < 0) {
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
    const baseUnitQtyValue = parseFloat(baseUnitQty) || 0;
    const itemWeightValue = parseFloat(itemWeight) || 0;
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
        base_unit_qty: baseUnitQtyValue,
        item_weight: itemWeightValue,
        price: priceNum,
        subtotal: qtyNum * (priceNum || 0),
        description: description,
        pr_id: null,
        pr_remaining_qty: null,
        conversion_factor: conversionFactor,
        validUnits: filteredUnitOptions,
      },
    ]);
    setProductID("");
    setCategoryID("");
    setQty("");
    setUnitID("");
    setPrice("");
    setDescription("");
    setBaseUnitQty("");
    setItemWeight("");
  };
  const editItemHandler = async (index, field, value) => {
    if (field === "qty" && value !== "") {
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        alertError("Qty harus lebih dari 0!");
        return;
      }
      const currentItem = listItem[index];
      if (
        currentItem.pr_id &&
        currentItem.pr_remaining_qty &&
        num > parseFloat(currentItem.pr_remaining_qty)
      ) {
        // qty PO yang dipesan utk PR tersebut tidak boleh melebihi sisa qty PR yang belum dipenuhi
        alertError(
          `Qty tidak boleh melebihi ${parseFloat(currentItem.pr_remaining_qty)}!`,
        );
        return;
      }
    }
    if (field === "price" && value !== "") {
      const num = parseFloat(value);
      if (isNaN(num) || num < 0) {
        alertError("Price tidak valid!");
        return;
      }
    }
    const updated = [...listItem];
    updated[index] = { ...updated[index], [field]: value };
    if (field === "qty") {
      const cf = updated[index].conversion_factor || 1;
      const baseUnitQty = (parseFloat(value) || 0) * cf;
      const sel = productData.find(
        (p) => p.product_id === updated[index].product_id,
      );
      const weightPerBaseUnit = parseFloat(sel?.weight_per_base_unit) || 0;
      updated[index].base_unit_qty = baseUnitQty;
      updated[index].item_weight = baseUnitQty * weightPerBaseUnit;
      updated[index].subtotal =
        (baseUnitQty / cf) * (parseFloat(updated[index].price) || 0);
    }
    if (field === "price") {
      updated[index].subtotal =
        (parseFloat(updated[index].qty) || 0) * (parseFloat(value) || 0);
    }
    if (field === "unit_id") {
      const cf =
        updated[index].validUnits?.find((u) => u.value === value)
          ?.conversion_factor ?? 1;
      updated[index].conversion_factor = cf;
      const baseUnitQty = (parseFloat(updated[index].qty) || 0) * cf;
      const sel = productData.find(
        (p) => p.product_id === updated[index].product_id,
      );
      const weightPerBaseUnit = parseFloat(sel?.weight_per_base_unit) || 0;
      updated[index].base_unit_qty = baseUnitQty;
      updated[index].item_weight = baseUnitQty * weightPerBaseUnit;
      updated[index].subtotal =
        (parseFloat(updated[index].qty) || 0) *
        (parseFloat(updated[index].price) || 0);
    }
    if (field === "product_id") {
      const sel = productData.find((p) => p.product_id === value);
      const selOpt = productOptions.find((opt) => opt.value === value);
      updated[index].category_id = sel?.category_name || "";
      updated[index].full_description =
        sel?.full_description || selOpt?.label || value;
      updated[index].unit_id = "";
      updated[index].base_unit_qty = 0;
      updated[index].item_weight = 0;
      updated[index].price = 0;
      updated[index].subtotal = 0;
      updated[index].conversion_factor = 1;
      // fetch validUnits untuk product baru
      const units = await getValidUnitsForProduct(
        value,
        productData,
        unitOptions,
        refreshAccessToken,
      );
      updated[index].validUnits = units;
    }
    setListItem(updated);
  };

  const handleEditIndex = async (index, item) => {
    const units = await getValidUnitsForProduct(
      item.product_id,
      productData,
      unitOptions,
      refreshAccessToken,
    );
    const updated = [...listItem];
    updated[index] = { ...updated[index], validUnits: units };
    setListItem(updated);
    setTimeout(() => setEditIndex(index), 0);
  };

  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    if (listItem.length === 0) {
      alertError("Daftar item tidak boleh kosong!");
      return;
    }
    for (const item of listItem) {
      if (!item.unit_id) {
        alertError(`Unit wajib diisi untuk produk ${item.product_id}!`);
        return;
      }
      if (
        !item.qty ||
        isNaN(parseFloat(item.qty)) ||
        parseFloat(item.qty) <= 0
      ) {
        alertError(
          `Qty wajib diisi dan harus lebih dari 0 untuk produk ${item.product_id}!`,
        );
        return;
      }
    }

    // item ber-weight tidak boleh digabung dengan item tidak ber-weight dalam satu PO
    const itemHasWeight = listItem.map((item) => {
      const products = productData.find(
        (product) => product.product_id === item.product_id,
      );
      return (parseFloat(products?.weight_per_base_unit) || 0) > 0;
    });
    const allItemHaveWeight = itemHasWeight.every(Boolean);
    const allItemNoWeight = itemHasWeight.every((weight) => !weight);
    if (!allItemHaveWeight && !allItemNoWeight) {
      return alertError(
        "Item kertas dan item bukan kertas tidak boleh digabung dalam satu Purchase Order yang sama!",
      );
    }
    // validasi purchase MOQ untuk pembelian kertas
    if (allItemHaveWeight) {
      const selectedSupplier = supplierData.find(
        (supplier) => supplier.supplier_id === supplierID,
      );
      const purchaseMOQ = parseFloat(selectedSupplier?.purchase_moq || 0);
      if (purchaseMOQ > 0 && totalWeight < purchaseMOQ) {
        return alertError(
          `Total item weight wajib memenuhi ${purchaseMOQ} kg!`,
        );
      }
    }
    const username = user?.username || user?.name || "";
    const payload = {
      po_date: date,
      supplier_id: supplierID,
      payment_type: paymentType,
      expected_arrival_date: expectedArrivalDate || null,
      include_tax: includeTax,
      tax_value: taxValue,
      total_weight: totalWeight,
      total,
      discount: parseFloat(discount) || 0,
      grand_total: grandTotal,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
      details: listItem.map((item) => ({
        pr_id: item.pr_id || null,
        product_id: item.product_id,
        order_qty: parseFloat(item.qty),
        unit_id: item.unit_id,
        base_unit_qty: parseFloat(item.base_unit_qty),
        item_weight: parseFloat(item.item_weight),
        price: parseFloat(item.price),
        subtotal: parseFloat(item.subtotal),
        description: item.description || null,
      })),
    };
    try {
      if (isAdd) {
        const result = await postPurchaseOrder(payload, refreshAccessToken);
        setPOID(result.data.po_id);
      } else {
        await putPurchaseOrderById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/purchase-order");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/purchase-order/add");
        }
        resetForm(
          [
            setPOID,
            setSupplierID,
            setExpectedArrivalDate,
            setPaymentType,
            setDiscount,
          ],
          form,
        );
        setDate(getTodayDate());
        setListItem([]);
        setPRID("");
        setCheckedPRItems({});
        setEditIndex(null);
        setIncludeTax(false);
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };
  const userRole = user !== null ? user.role : "";
  const canEdit = userRole !== "inventory";
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <div className="no-print">
        <FormHeader
          title={
            isAdd
              ? "Add New Purchase Order"
              : isEdit
                ? "Edit Purchase Order"
                : "View Purchase Order"
          }
          onEdit={
            isView &&
            canEdit &&
            poStatus !== "completed" &&
            poStatus !== "canceled"
              ? () =>
                  navigate(
                    `/transactions/purchase-order/edit/${encodeURIComponent(id)}`,
                  )
              : null
          }
        />
      </div>
      {isView && (
        <div className="d-flex justify-content-end mb-3 d-print-none">
          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={exportPDFHandler}
          >
            Export PDF
          </button>
        </div>
      )}
      <form className="p-0 needs-validation" noValidate>
        <FormTransactionContainer title="Header" mode={mode}>
          <div className="row">
            <div className="col-md-6">
              <InputGroup
                label="No."
                value={POID}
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
                  disabled={isEdit}
                  required
                  options={supplierOptions}
                />
              )}
            </div>
            <div className="col-md-6">
              <InputGroup
                label="Expected Arrival Date"
                type="date"
                value={expectedArrivalDate}
                onChange={expectedArrivalDateChangeHandler}
                disabled={isView}
                min={date}
              />
              <SelectGroup
                label="Payment Method"
                value={paymentType}
                onChange={paymentTypeHandler}
                required={isAdd || isEdit}
                disabled={isView}
                options={paymentOptions}
              />
              {isView && poStatus && (
                <InputGroup label="Status" value={poStatus} disabled />
              )}
            </div>
          </div>
        </FormTransactionContainer>
        <FormTransactionContainer title="Detail" mode={mode}>
          {(isAdd || isEdit) && (
            <div className="row">
              <ReferenceBar
                label="Purchase Requisition"
                toggleModalId="modalPRRef"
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
                <TextareaGroup
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ height: "120px" }}
                />
                <div className="text-end mt-auto">
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 mb-3"
                    onClick={addItemHandler}
                  >
                    Add to Product List
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Product List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Qty",
                "Unit",
                "Base Unit Qty",
                "Item Weight",
                "Price",
                "Subtotal",
                "Description",
                "PR No.",
                ...(isView ? ["Received Qty"] : []),
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "qty",
                "unit_id",
                "base_unit_qty",
                "item_weight",
                "price",
                "subtotal",
                "description",
                "pr_id",
                ...(isView ? ["received_qty"] : []),
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Daftar belum ditambahkan."
              actionCell={(col, item) => {
                const index = listItem.findIndex(
                  (i) =>
                    i.product_id === item.product_id && i.pr_id === item.pr_id,
                );
                const isEditing = editIndex === index;
                const isFromPR = !!item.pr_id;
                const isLocked = parseFloat(item.received_qty) > 0;

                if (col === "product_id") {
                  return isEditing && !isFromPR && !isLocked ? (
                    <SelectGroup
                      value={item.product_id}
                      onChange={(event) =>
                        editItemHandler(index, "product_id", event.target.value)
                      }
                      options={productOptions}
                      isTable
                    />
                  ) : isView ? (
                    <>
                      <span className="d-print-none">{item.product_id}</span>
                      <span className="d-none d-print-inline">
                        {item.supplier_product_code || item.product_id}
                      </span>
                    </>
                  ) : (
                    item.product_id
                  );
                }
                if (col === "full_description") {
                  return isView ? (
                    <>
                      <span className="d-print-none">
                        {item.full_description || "-"}
                      </span>
                      <span className="d-none d-print-inline">
                        {item.supplier_product_name ||
                          item.full_description ||
                          "-"}
                      </span>
                    </>
                  ) : (
                    item.full_description || "-"
                  );
                }
                if (col === "qty") {
                  return isEditing && !isLocked ? (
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
                if (col === "unit_id") {
                  return isEditing && !isFromPR && !isLocked ? (
                    <SelectGroup
                      value={item.unit_id}
                      onChange={(event) =>
                        editItemHandler(index, "unit_id", event.target.value)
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
                if (col === "base_unit_qty")
                  return parseFloat(item.base_unit_qty) || "-";
                if (col === "item_weight")
                  return parseFloat(item.item_weight) || "-";
                if (col === "price") {
                  return isEditing ? (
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
                if (col === "subtotal") {
                  return rupiah(item.subtotal);
                }
                if (col === "description") {
                  return isEditing ? (
                    <InputGroup
                      value={item.description}
                      onChange={(event) =>
                        editItemHandler(
                          index,
                          "description",
                          event.target.value,
                        )
                      }
                      isTable
                    />
                  ) : (
                    item.description || "-"
                  );
                }
                if (col === "pr_id") {
                  return item.pr_id || "-";
                }
                if (col === "received_qty")
                  return parseFloat(item.received_qty) || 0;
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
                          onClick={() => handleEditIndex(index, item)}
                          className="btn btn-warning btn-sm mb-1 me-2"
                        >
                          <FaPen />
                        </button>
                      )}
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => deleteItemHandler(index)}
                          className="btn btn-outline-danger btn-sm"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  );
                }
                return item[col] ?? "-";
              }}
              numericColumns={[
                "qty",
                "base_unit_qty",
                "item_weight",
                "price",
                "subtotal",
                "received_qty",
              ]}
            />

            {/* Summary */}
            <div className="mt-4 border rounded p-3 bg-white">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">Total Weight</span>
                <span>{totalWeight.toFixed(2)} kg</span>
              </div>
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
          onCancel={() => navigate("/transactions/purchase-order")}
        />
      </form>
      <ReferenceDataInfo
        modalId="modalPRRef"
        title="Purchase Requisition"
        value={PRID}
        onChange={PRChangeHandler}
        dropdownOptions={prOptions}
        onApply={applyPRHandler}
        dataItems={PRItems}
        checkedItems={checkedPRItems}
        onToggleCheck={toggleCheckPRHandler}
        columns={columnsPR}
        tableHeaders={headersPR}
      />
    </div>
  );
}

export default POForm;
