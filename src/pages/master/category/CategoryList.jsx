import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";

function CategoryList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = ["category_id", "category_name"];
  const headers = ["No.", "Name", "Action"];

  React.useEffect(() => {
    async function fetchCategoryDetail() {
      try {
        const result = await getCategories({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.categories);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchCategoryDetail();
  }, [keyword, refreshAccessToken]);

  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }
  return (
    <TablePageLayout
      title="Category Data"
      filterBar={
        <FilterBar
          defaultKeyword={keyword}
          search={(value) => setKeyword(value)}
        />
      }
      table={
        <DataTable
          headers={headers}
          data={data}
          columns={columns}
          onAction={(item) => (
            <ActionButton
              showEdit={true}
              onEdit={() =>
                navigate(`/master/category/edit/${item.category_id}`)
              }
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/master/category/add")}
    />
  );
}

export default CategoryList;
