import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import FormHeader from "../../../components/ui/FormHeader";
import FormTransactionContainer from "../../../components/ui/FormTransactionContainer";
import ReferenceBar from "../../../components/ui/transactions/ReferenceBar";
import ReferenceDataInfo from "../../../components/ui/transactions/ReferenceDataInfo";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import TextareaGroup from "../../../components/ui/TextareaGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";
import FormFooter from "../../../components/ui/FormFooter";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import {
  getDeliveryOrderById,
  getLocations,
  getProducts,
  getUnits,
  postDeliveryOrder,
  putDeliveryOrderById,
  getSalesOrder,
  getSOAvailableItemsForDO,
} from "../../../utils/api";
import useResetForm from "../../../hooks/useResetForm";
import getTodayDate from "../../../utils/getTodayDate";
import { FaTrash } from "react-icons/fa";
import getValidUnitsForProduct from "../../../utils/getValidUnitsForProducts";
import BatchModal from "../../../components/ui/transactions/BatchModal";

const headersSO = [
  "Category",
  "No.",
  "Product",
  "Qty",
  "Unit",
  "Based Unit Qty",
  "Action",
];
const columnsSO = [
  "category_name",
  "product_id",
  "full_description",
  "qty",
  "unit_name",
  "base_unit_qty",
];

function DOForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const resetForm = useResetForm();

  // State Header
  const [DOID, , setDOID] = useInput("");
  const [date, dateChangeHandler, setDate] = useInput(getTodayDate());
  const [location, , setLocation] = useInput("LOC-002");
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  // State Detail
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [categoryID, , setCategoryID] = useInput("");
  // State List & UI
  const [listItem, setListItem] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [productData, setProductData] = React.useState([]); // menyimpan seluruh data produk aktif secara lengkap
  // State SO Reference
  const [SOID, SOChangeHandler, setSOID] = useInput("");
  const [SOItems, setSOItems] = React.useState([]);
  const [checkedSOItems, setCheckedSOItems] = React.useState({});
  const [SOOptions, setSOOptions] = React.useState([]);
  // State Batch Modal
  const [showModal, setShowModal] = React.useState(false);
  const [batchTargetIndex, setBatchTargetIndex] = React.useState(null);
  const [batchProductId, setBatchProductId] = React.useState("");
  const [batchProductLabel, setBatchProductLabel] = React.useState("");
  // Dropdown options
  const productParams = React.useMemo(() => ({ active_only: true }), []);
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

  const getLocationName = (locationId) =>
    locationOptions.find((opt) => opt.value === locationId)?.label ||
    locationId;
  const getBaseUnitName = (productId) =>
    productData.find((product) => product.product_id === productId)
      ?.unit_name || "-";

  // Fetch product data untuk auto-fill category
  React.useEffect(() => {
    const fetchProductData = async () => {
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
    };
    fetchProductData();
  }, [refreshAccessToken]);

  // Auto-fill category saat product dipilih
  React.useEffect(() => {
    if (productID && productData.length > 0) {
      const selected = productData.find((p) => p.product_id === productID);
      setCategoryID(selected?.category_name || "");
    } else {
      setCategoryID("");
    }
  }, [productID, productData, setCategoryID]);

  // Fetch daftar SO yang masih belum selesai untuk dropdown referensi
  React.useEffect(() => {
    const fetchSalesOrders = async () => {
      try {
        const result = await getSalesOrder({}, refreshAccessToken);
        const SalesOrderList = result.data ? result.data.so : [];
        setSOOptions(
          SalesOrderList.filter(
            (list) =>
              list.status === "pending" || list.status === "partially ship",
          ).map((list) => ({
            value: list.so_id,
            label: list.so_id,
          })),
        );
      } catch (error) {
        console.error("Gagal mengambil SO: " + error.message);
        setSOOptions([]);
      }
    };
    if (!isView) {
      fetchSalesOrders();
    }
  }, [refreshAccessToken, isView]);

  // Fetch ulamg SO items saat SOID berubah
  React.useEffect(() => {
    const fetchSOItems = async () => {
      if (!SOID) {
        setSOItems([]);
        return;
      }
      try {
        const result = await getSOAvailableItemsForDO(SOID, refreshAccessToken);
        setSOItems(result.data.availableItems || []);
        setCheckedSOItems({});
      } catch (error) {
        console.error(error.message);
        setSOItems([]);
      }
    };
    fetchSOItems();
  }, [SOID, refreshAccessToken]);

  // Fetch DO data untuk edit/view
  React.useEffect(() => {
    if ((isEdit || isView) && id && productData.length > 0) {
      const fetchDO = async () => {
        try {
          setLoading(true);
          const result = await getDeliveryOrderById(id, refreshAccessToken);
          const do_data = result.data.deliveryOrder;
          setDOID(do_data.do_id);
          setDate(do_data.do_date?.split("T")[0] || "");
          setLocation(do_data.location_id);
          setDescription(do_data.description || "");
          // map field BE ke field tabel
          const mappedDetails = await Promise.all(
            (do_data.details || []).map(async (item) => ({
              category_id: item.category_name,
              product_id: item.product_id,
              full_description: item.product_name,
              qty: item.qty,
              total: item.total,
              unit_id: item.unit_id,
              so_id: item.so_id,
              gr_detail_id: item.gr_detail_id || null,
              conversion_factor: 1,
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
          console.error("Gagal mengambil detail data:", error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchDO();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView, productData, unitOptions]);

  // Handlers
  const toggleCheckSOHandler = (product_id) => {
    setCheckedSOItems((prev) => ({ ...prev, [product_id]: !prev[product_id] }));
  };
  const applySOHandler = () => {
    const selectedItems = SOItems.filter(
      (item) => checkedSOItems[item.product_id] === true,
    );
    if (selectedItems.length === 0) {
      return alertError("Wajib pilih minimal satu item!");
    }
    const newReferenceSOItems = selectedItems.filter((item) =>
      listItem.every((old) => old.product_id !== item.product_id),
    );
    if (newReferenceSOItems.length === 0) {
      return alertError("Item sudah ada di daftar!");
    }
    const addedNewReferenceSO = newReferenceSOItems.map((item) => ({
      category_id: item.category_name,
      product_id: item.product_id,
      full_description: item.full_description,
      qty: 0,
      total: 0,
      unit_id: "",
      so_id: SOID,
      gr_detail_id: null,
    }));
    setListItem((prevItem) => [...prevItem, ...addedNewReferenceSO]);
    setCheckedSOItems({});
    alertSuccess(`${addedNewReferenceSO.length} item berhasil ditambahkan`);
  };

  const openBatchModalForNew = () => {
    if (!productID) {
      return alertError("Pilih produk terlebih dahulu!");
    }
    const isDuplicate = listItem.some((item) => item.product_id === productID);
    if (isDuplicate) {
      return alertError("Produk sudah ada di daftar!");
    }
    setBatchTargetIndex(null);
    setBatchProductId(productID);
    const selectedProduct = productOptions.find(
      (option) => option.value === productID,
    );
    setBatchProductLabel(selectedProduct?.label || productID);
    setShowModal(true);
  };

  const openBatchModalForRow = (index) => {
    const item = listItem[index];
    setBatchTargetIndex(index);
    setBatchProductId(item.product_id);
    setBatchProductLabel(item.full_description || item.product_id);
    setShowModal(true);
  };

  const closeBatchModal = () => {
    setShowModal(false);
    setBatchTargetIndex(null);
    setBatchProductId("");
    setBatchProductLabel("");
  };

  const applyBatchHandler = (batchResult) => {
    if (batchTargetIndex === null) {
      // tambah baris baru
      const selectedProductData = productData.find(
        (product) => product.product_id === batchProductId,
      );
      const selectedProduct = productOptions.find(
        (option) => option.value === batchProductId,
      );
      setListItem((prevItem) => [
        ...prevItem,
        {
          category_id: categoryID,
          product_id: batchProductId,
          full_description:
            selectedProductData?.full_description ||
            selectedProduct?.label ||
            batchProductId,
          qty: batchResult.qty,
          total: batchResult.total,
          unit_id: batchResult.unit_id,
          so_id: null,
          gr_detail_id: batchResult.gr_detail_id,
        },
      ]);
      setProductID("");
      setCategoryID("");
    } else {
      // ganti batch di baris yang sudah ada
      setListItem((prev) => {
        const updated = [...prev];
        updated[batchTargetIndex] = {
          ...updated[batchTargetIndex],
          qty: batchResult.qty,
          total: batchResult.total,
          unit_id: batchResult.unit_id,
          gr_detail_id: batchResult.gr_detail_id,
        };
        return updated;
      });
    }
  };

  const deleteItemHandler = (idx) =>
    setListItem((prev) => prev.filter((_, i) => i !== idx));

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    if (listItem.length === 0) {
      alertError("Daftar barang tidak boleh kosong!");
      return;
    }
    for (const item of listItem) {
      if (!item.qty || parseFloat(item.qty) <= 0 || !item.unit_id) {
        return alertError(`Batch wajib dipilih terlebih dahulu!`);
      }
    }
    const payload = {
      do_date: date,
      location_id: location,
      description: description || null,
      details: listItem.map((item) => ({
        so_id: item.so_id || null,
        product_id: item.product_id,
        qty: parseFloat(item.qty),
        unit_id: item.unit_id,
        gr_detail_id: item.gr_detail_id || null,
      })),
    };
    try {
      if (isAdd) {
        const result = await postDeliveryOrder(payload, refreshAccessToken);
        setDOID(result.data.do_id);
      } else {
        await putDeliveryOrderById(id, payload, refreshAccessToken);
      }
      if (actionType === "SAVE_DATA") {
        await alertSuccess("Data berhasil disimpan");
        return navigate("/transactions/delivery-order");
      } else {
        if (isEdit) {
          await alertSuccess("Data berhasil disimpan");
          return navigate("/transactions/delivery-order/add");
        }
        resetForm([setDOID, setDescription], form);
        setDate(getTodayDate());
        setListItem([]);
        setSOID("");
        setSOItems([]);
        setCheckedSOItems({});
        alertSuccess("Data berhasil disimpan");
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const userRole = user !== null ? user.role : "";
  const canEdit = userRole !== "toko";

  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? "Add New Delivery Order"
            : isEdit
              ? "Edit Delivery Order"
              : "View Delivery Order"
        }
        onEdit={
          isView && canEdit
            ? () =>
                navigate(
                  `/transactions/delivery-order/edit/${encodeURIComponent(id)}`,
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
                value={DOID}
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
              <InputGroup
                label="Location"
                value={getLocationName(location)}
                disabled
                required
              />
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

        <FormTransactionContainer mode={mode} title="Detail">
          {(isAdd || isEdit) && (
            <>
              <ReferenceBar label="Sales Order" toggleModalId="modalSORef" />
              <div className="row">
                <div className="col-md-6">
                  <SelectGroup
                    label="Product No. - Name"
                    value={productID}
                    onChange={productChangeHandler}
                    options={productOptions}
                  />
                  <InputGroup label="Category" value={categoryID} disabled />
                </div>
                <div className="col-md-6 d-flex flex-column">
                  <div className="text-end mt-auto">
                    <button
                      type="button"
                      className="btn btn-primary px-4 py-2 mb-3"
                      onClick={openBatchModalForNew}
                    >
                      Choose stock from INT
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className={isAdd || isEdit ? "mt-5" : "mt-0"}>
            <div className="mb-3 fw-bold text-secondary">
              <h6>Delivery Order List</h6>
            </div>
            <TransactionDataTable
              headers={[
                "Category",
                "No.",
                "Product",
                "Qty",
                "Total",
                "Unit",
                "Sales Order No.",
                ...(isAdd || isEdit ? ["Actions"] : []),
              ]}
              columns={[
                "category_id",
                "product_id",
                "full_description",
                "qty",
                "total",
                "unit_id",
                "so_id",
                ...(isAdd || isEdit ? ["actions"] : []),
              ]}
              dataItems={listItem}
              message="Daftar belum ditambahkan."
              actionCell={(col, item) => {
                const index = listItem.findIndex(
                  (i) => i.product_id === item.product_id,
                );
                if (col === "product_id") {
                  return item.product_id;
                }
                if (col === "full_description") {
                  return item.full_description || "-";
                }
                if (col === "qty") {
                  return parseFloat(item.qty) > 0 ? parseFloat(item.qty) : "-";
                }
                if (col === "total") {
                  return parseFloat(item.total) || "-";
                }
                if (col === "unit_id") {
                  return item.unit_id ? getBaseUnitName(item.product_id) : "-";
                }
                if (col === "actions") {
                  return (
                    <div className="d-flex justify-content-center gap-1">
                      <button
                        type="button"
                        onClick={() => openBatchModalForRow(index)}
                        className="btn btn-warning btn-sm mb-1 me-2"
                      >
                        {item.gr_detail_id ? "Ganti Batch" : "Pilih Batch"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItemHandler(index)}
                        className="btn btn-danger btn-sm mb-1 me-2"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  );
                }
                return item[col] || "-";
              }}
            />
          </div>
        </FormTransactionContainer>

        <FormFooter
          mode={mode}
          onSave={(e) => submitHandler(e, "SAVE_DATA")}
          onSaveAndNew={(e) => submitHandler(e, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/transactions/delivery-order")}
        />
      </form>
      {showModal && (
        <BatchModal
          show={showModal}
          productId={batchProductId}
          currentDoId={isEdit ? id : null}
          onApply={applyBatchHandler}
          onClose={closeBatchModal}
          productLabel={batchProductLabel}
          readOnly={false}
        />
      )}
      {(isAdd || isEdit) && (
        <ReferenceDataInfo
          modalId="modalSORef"
          title="Sales Order"
          value={SOID}
          onChange={SOChangeHandler}
          dropdownOptions={SOOptions}
          onApply={applySOHandler}
          dataItems={SOItems}
          checkedItems={checkedSOItems}
          onToggleCheck={toggleCheckSOHandler}
          columns={columnsSO}
          tableHeaders={headersSO}
        />
      )}
    </div>
  );
}

export default DOForm;
