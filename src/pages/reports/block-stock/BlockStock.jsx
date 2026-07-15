import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import { getCategories, getProducts, getCustomers } from "../../../utils/api";

const statusOptions = [
  { value: "finished", label: "Finished" },
  { value: "unfinished", label: "Unfinished" },
];

function BlockStock() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [fromDate, fromDateChangeHandler, setFromDate] = useInput("");
  const [toDate, toDateChangeHandler, setToDate] = useInput("");
  const [categoryID, categoryChangeHandler, setCategoryID] = useInput("");
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [customerID, customerChangeHandler, setCustomerID] = useInput("");
  const [status, statusChangeHandler, setStatus] = useInput("");
  const [productData, setProductData] = React.useState([]);

  const categoryOptions = useFetchOptions(
    getCategories,
    "category_id",
    "category_name",
    true,
    refreshAccessToken,
    "categories",
  );
  const customerOptions = useFetchOptions(
    getCustomers,
    "customer_id",
    "customer_name",
    true,
    refreshAccessToken,
    "customers",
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
  // reset product saat kategori berubah
  React.useEffect(() => {
    setProductID("");
  }, [categoryID, setProductID]);

  const viewHandler = () => {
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
    if (customerID) {
      params.set("customer_id", customerID);
    }
    if (status) {
      params.set("status", status);
    }
    const category = categoryOptions.find((option) => option.value === categoryID);
    const customer = customerOptions.find((option) => option.value === customerID);
    if (category) {
      params.set("category_name", category.label);
    }
    if (customer) {
      params.set("customer_name", customer.label);
    }
    if (status) {
      params.set(
        "status_label",
        statusOptions.find((option) => option.value === status)?.label || status,
      );
    }
    navigate(`/reports/block-stock/result?${params.toString()}`);
  };

  const cancelHandler = () => {
    setFromDate("");
    setToDate("");
    setCategoryID("");
    setProductID("");
    setCustomerID("");
    setStatus("");
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Block Stock</h4>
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
            label="Customer No. - Name"
            value={customerID}
            onChange={customerChangeHandler}
            options={customerOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Status"
            value={status}
            onChange={statusChangeHandler}
            options={statusOptions}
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
export default BlockStock;
