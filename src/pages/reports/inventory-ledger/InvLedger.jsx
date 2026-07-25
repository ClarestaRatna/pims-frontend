import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import { getCategories, getProducts, getLocations } from "../../../utils/api";

function InventoryLedger() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [fromDate, fromDateChangeHandler, setFromDate] = useInput("");
  const [toDate, toDateChangeHandler, setToDate] = useInput("");
  const [categoryID, categoryChangeHandler, setCategoryID] = useInput("");
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [locationID, locationChangeHandler, setLocationID] = useInput("");
  const [locationError, setLocationError] = React.useState(false);
  const [productData, setProductData] = React.useState([]);

  const categoryOptions = useFetchOptions(
    getCategories,
    "category_id",
    "category_name",
    true,
    refreshAccessToken,
    "categories",
  );
  const locationOptions = useFetchOptions(
    getLocations,
    "location_id",
    "location_name",
    false,
    refreshAccessToken,
    "locations",
  );

  // fetch product data
  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const result = await getProducts(null, refreshAccessToken);
        if (result.status === "success") {
          setProductData(result.data.products);
        }
      } catch (error) {
        console.error(error.message);
      }
    };
    fetchProducts();
  }, [refreshAccessToken]);
  // filter product berdasarkan kategori
  const filteredProductOptions = React.useMemo(() => {
    const filtered = categoryID
      ? productData.filter((p) => p.category_id === categoryID)
      : productData;
    return filtered.map((p) => ({
      value: p.product_id,
      label: `${p.product_id} - ${p.full_description}`,
    }));
  }, [categoryID, productData]);
  // reset produk saat kategori berubah
  React.useEffect(() => {
    setProductID("");
  }, [categoryID, setProductID]);

  const viewHandler = () => {
    if (!locationID) {
      setLocationError(true);
      return;
    }
    setLocationError(false);

    const params = new URLSearchParams();
    if (fromDate) {
      params.set("from", fromDate);
    }
    if (toDate) {
      params.set("to", toDate);
    }
    if (categoryID) {
      params.set("category_id", categoryID);
    }
    if (productID) {
      params.set("product_id", productID);
    }
    params.set("location_id", locationID);

    const location = locationOptions.find(
      (option) => option.value === locationID,
    );
    const product = filteredProductOptions.find(
      (option) => option.value === productID,
    );
    if (location) {
      params.set("location_name", location.label);
    }
    if (product) {
      params.set("product_name", product.label);
      // pisah product_id dan product_name untuk summary di result
      const [productID, ...productName] = product.label.split(" - ");
      params.set("product_id_label", productID);
      params.set("product_name_label", productName.join(" - "));
    }
    navigate(`/reports/inventory-ledger/result?${params.toString()}`);
  };

  // reset parameter
  const cancelHandler = () => {
    setFromDate("");
    setToDate("");
    setCategoryID("");
    setProductID("");
    setLocationID("");
    setLocationError(false);
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Inventory Ledger</h4>
      <div className="card p-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="mb-0">
          <InputGroup
            label="From"
            type="date"
            value={fromDate}
            onChange={fromDateChangeHandler}
          />
        </div>
        <div className="mb-0">
          <InputGroup
            label="To"
            type="date"
            value={toDate}
            onChange={toDateChangeHandler}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Category"
            value={categoryID}
            onChange={categoryChangeHandler}
            options={categoryOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Product No. - Name"
            value={productID}
            onChange={productChangeHandler}
            options={filteredProductOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Location"
            value={locationID}
            onChange={(event) => {
              locationChangeHandler(event);
              setLocationError(false);
            }}
            options={locationOptions}
            required
          />
          {locationError && (
            <div className="text-danger small">
              Location wajib dipilih!
            </div>
          )}
        </div>
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={viewHandler}
          >
            View
          </button>
          <button
            type="button"
            className="btn btn-danger px-4"
            onClick={cancelHandler}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default InventoryLedger;
