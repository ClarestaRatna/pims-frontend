import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import useFetchOptions from "../../../hooks/useFetchOptions";
import SelectGroup from "../../../components/ui/SelectGroup";
import AuthContext from "../../../contexts/AuthContext";
import { getCategories, getLocations, getProducts } from "../../../utils/api";

function InventoryReport() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [basedOn, setBasedOn] = React.useState("stock");
  const [category, categoryChangeHandler, setCategory] = useInput("");
  const [product, productChangeHandler, setProduct] = useInput("");
  const [location, locationChangeHandler, setLocation] = useInput("");

  // dropdown UI
  const categoryOptions = useFetchOptions(
    getCategories,
    "category_id",
    "category_name",
    false,
    refreshAccessToken,
    "categories",
  );
  const productOptions = useFetchOptions(
    getProducts,
    "product_id",
    "full_description",
    true,
    refreshAccessToken,
    "products",
  );
  const locationOptions = useFetchOptions(
    getLocations,
    "location_id",
    "location_name",
    false,
    refreshAccessToken,
    "locations",
  );
  // reset parameter
  const cancelHandler = () => {
    setCategory("");
    setProduct("");
    setLocation("");
    setBasedOn("stock");
  };
  // tampilkan hasil
  const viewHandler = () => {
    if (!location) {
      alert("Location wajib dipilih!");
      return;
    }
    const params = new URLSearchParams();
    params.set("location_id", location);
    params.set("based_on", basedOn);
    if (category) {
      params.set("category_id", category);
    }
    if (product) {
      params.set("product_id", product);
    }
    navigate(`/reports/inventory/result?${params.toString()}`);
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Inventory Report</h4>
      <div className="card p-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="mb-3 mt-2">
          <label className="form-label fw-bold-secondary d-block">
            Based On
          </label>
          <div className="form-check form-check-inline">
            <input
              type="radio"
              id="basedOnStock"
              name="basedOn"
              className="form-check-input"
              checked={basedOn === "stock"}
              onChange={() => setBasedOn("stock")}
            />
            <label htmlFor="basedOnStock" className="form-check-label">
              Stock
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input
              type="radio"
              id="basedOnStockValue"
              name="basedOn"
              className="form-check-input"
              checked={basedOn === "stock_value"}
              onChange={() => setBasedOn("stock_value")}
            />
            <label htmlFor="basedOnStockValue" className="form-check-label">
              Stock Value
            </label>
          </div>
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Category"
            value={category}
            onChange={categoryChangeHandler}
            options={categoryOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Product No. - Name"
            value={product}
            onChange={productChangeHandler}
            options={productOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Location"
            value={location}
            onChange={locationChangeHandler}
            options={locationOptions}
            required
          />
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

export default InventoryReport;
