import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import SelectGroup from "../../../components/ui/SelectGroup";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import {
  getCategories,
  getProducts,
  getLocations,
  getSuppliers,
} from "../../../utils/api";
import Swal from "sweetalert2";

function InventoryReport() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [categoryID, categoryChangeHandler, setCategoryID] = useInput("");
  const [productID, productChangeHandler, setProductID] = useInput("");
  const [supplierID, supplierChangeHandler, setSupplierID] = useInput("");
  const [locationID, locationChangeHandler, setLocationID] = useInput("");
  const [productData, setProductData] = React.useState([]);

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
  // filter produk berdasarkan kategori
  const filteredProductOptions = React.useMemo(() => {
    const filtered = categoryID
      ? productData.filter((p) => p.category_id === categoryID)
      : productData;
    return filtered.map((p) => ({
      value: p.product_id,
      label: `${p.product_id} - ${p.full_description}`,
    }));
  }, [categoryID, productData]);
  // reset product saat kategori diubah
  React.useEffect(() => {
    setProductID("");
  }, [categoryID, setProductID]);

  // membuat url params berdasarkan pencarian
  const urlParams = (type) => {
    const params = new URLSearchParams();
    params.set("type", type); // menampilkan data barang berlokasi JNJ atau INT
    if (categoryID) {
      params.set("category_id", categoryID);
    }
    if (productID) {
      params.set("product_id", productID);
    }
    if (supplierID) {
      params.set("supplier_id", supplierID);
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
    if (supplierID) {
      const supplier = supplierOptions.find(
        (option) => option.value === supplierID,
      );
      if (supplier) {
        params.set("supplier_name", supplier.label);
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
    return params.toString();
  };

  const viewHandler = async () => {
    const result = await Swal.fire({
      title: "Lihat stok untuk lokasi?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "INT (Gudang)",
      denyButtonText: "JNJ (Toko)",
      cancelButtonText: "Batal",
      confirmButtonColor: "#6366f1",
      denyButtonColor: "#0ea5e9",
    });
    if (result.isConfirmed) {
      navigate(`/reports/inventory/result?${urlParams("INT")}`);
    } else if (result.isDenied) {
      navigate(`/reports/inventory/result?${urlParams("JNJ")}`);
    }
  };
  // reset parameter pencarian
  const cancelHandler = () => {
    setCategoryID("");
    setProductID("");
    setSupplierID("");
    setLocationID("");
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Inventory Report</h4>
      <div className="card p-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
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
            label="Supplier No. - Name"
            value={supplierID}
            onChange={supplierChangeHandler}
            options={supplierOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Location"
            value={locationID}
            onChange={locationChangeHandler}
            options={locationOptions}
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
