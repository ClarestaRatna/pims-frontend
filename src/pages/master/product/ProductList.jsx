import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import AuthContext from "../../../contexts/AuthContext";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../../utils/api";
import useSearchFilter from "../../../hooks/useSearchFilter";

function ProductList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = [
    "product_id",
    "full_description",
    "brand_id",
    "category_id",
    "unit_id",
    "min_stock",
    "status",
  ];
  const headers = [
    "Stock Code",
    "Full Description",
    "Brand",
    "Category",
    "Base Unit",
    "Minimum Stock",
    "Status",
    "Actions",
  ];

  React.useEffect(() => {
    async function fetchProductData() {
      try {
        const result = await getProducts({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.products);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProductData();
  }, [keyword, refreshAccessToken]);
  if (loading) {
    return <p>Loading data...</p>;
  }

  return (
    <TablePageLayout
      title="Product Data"
      filterBar={
        <FilterBar
          defaultKeyword={keyword}
          search={(value) => setKeyword(value)}
          placeholder="Search Code / Description"
        />
      }
      table={
        <DataTable
          headers={headers}
          data={data}
          columns={columns}
          onAction={(item) => (
            <ActionButton
              showView={true}
              showEdit={true}
              onView={() => navigate(`/master/product/view/${item.product_id}`)}
              onEdit={() => navigate(`/master/product/edit/${item.product_id}`)}
            />
          )}
          numericColumns={["min_stock"]}
        />
      }
      onAdd={() => navigate("/master/product/add")}
    />
  );
}

export default ProductList;
