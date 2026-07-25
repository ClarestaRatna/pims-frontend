import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import {
  getCategories,
  getProducts,
  getSuppliers,
  getLocations,
} from "../../../utils/api";

function PurchaseReport() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [fromDate, fromDateChangeHandler, setFromDate] = useInput("");
  const [toDate, toDateChangeHandler, setToDate] = useInput("");
  const [categoryID, categoryChangeHandler, setCategoryID] = useInput("");
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [supplierID, supplierChangeHandler, setSupplierID] = useInput("");
  const [locationID, locationChangeHandler, setLocationID] = useInput("");
  const [productData, setProductData] = React.useState([]);
  const [reportType, setReportType] = React.useState("iv");

  const categoryOptions = useFetchOptions(
    getCategories,
    "category_id",
    "category_name",
    true,
    refreshAccessToken,
    "categories",
  );
  const supplierOptions = useFetchOptions(
    getSuppliers,
    "supplier_id",
    "supplier_name",
    true,
    refreshAccessToken,
    "suppliers",
  );
  const locationOptions = useFetchOptions(
    getLocations,
    "location_id",
    "location_name",
    false,
    refreshAccessToken,
    "locations",
  );
  const isFreight = reportType === "freight";

  // fetch product data
  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const result = await getProducts(null, refreshAccessToken);
        if (result.status === "success") setProductData(result.data.products);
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
  // reset product saat category berubah
  React.useEffect(() => {
    setProductID("");
  }, [categoryID, setProductID]);

  const viewHandler = () => {
    // menambahkan url query string jika ada -> params.set(key, value)
    const params = new URLSearchParams();
    params.set("report_type", reportType);
    if (fromDate) {
      params.set("from", fromDate);
    }
    if (toDate) {
      params.set("to", toDate);
    }
    if (supplierID) {
      params.set("supplier_id", supplierID);
    }
    if (supplierID) {
      const supplier = supplierOptions.find(
        (option) => option.value === supplierID,
      );
      if (supplier) {
        params.set("supplier_name", supplier.label);
      }
    }
    // field Category, Product, Location untuk laporan IV
    if (!isFreight) {
      if (categoryID) {
        params.set("category_id", categoryID);
      }
      if (productID) {
        params.set("product_id", productID);
      }
      if (locationID) {
        params.set("location_id", locationID);
      }
      // simpan label untuk keperluan tampilan result
      if (categoryID) {
        const category = categoryOptions.find(
          (option) => option.value === categoryID,
        );
        if (category) {
          params.set("category_name", category.label);
        }
      }
      if (locationID) {
        const location = locationOptions.find(
          (option) => option.value === locationID,
        );
        if (location) {
          params.set("location_name", location.label);
        }
      }
      if (productID) {
        const product = filteredProductOptions.find(
          (option) => option.value === productID,
        );
        if (product) {
          params.set("product_name", product.label);
        }
      }
    }
    navigate(`/reports/purchasing/result?${params.toString()}`);
  };

  // reset parameter pencarian
  const cancelHandler = () => {
    setFromDate("");
    setToDate("");
    setCategoryID("");
    setProductID("");
    setSupplierID("");
    setLocationID("");
    setReportType("iv");
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Purchasing Report</h4>
      <div className="card p-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="mb-3">
          <label className="form-label fw-medium">Report Based On</label>
          <div className="d-flex gap-4">
            <div className="form-check">
              <input
                type="radio"
                className="form-check-input"
                id="reportTypeIV"
                name="reportType"
                checked={reportType === "iv"}
                onChange={() => setReportType("iv")}
              />
              <label className="form-check-label" htmlFor="reportTypeIV">
                Invoice Verification
              </label>
            </div>
            <div className="form-check">
              <input
                type="radio"
                className="form-check-input"
                id="reportTypeFreight"
                name="reportType"
                checked={reportType === "freight"}
                onChange={() => setReportType("freight")}
              />
              <label className="form-check-label" htmlFor="reportTypeFreight">
                Freight
              </label>
            </div>
          </div>
        </div>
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
        {!isFreight && (
          <>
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
          </>
        )}
        <div className="mb-0">
          <SelectGroup
            label="Supplier No. - Name"
            value={supplierID}
            onChange={supplierChangeHandler}
            options={supplierOptions}
          />
        </div>
        {!isFreight && (
          <div className="mb-0">
            <SelectGroup
              label="Location"
              value={locationID}
              onChange={locationChangeHandler}
              options={locationOptions}
            />
          </div>
        )}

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

export default PurchaseReport;
