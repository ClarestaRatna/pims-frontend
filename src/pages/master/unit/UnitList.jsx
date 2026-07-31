import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getUnits } from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";

function UnitList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = ["unit_id", "unit_name"];
  const headers = ["No.", "Name", "Action"];

  React.useEffect(() => {
    async function fetchUnitData() {
      try {
        const result = await getUnits({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.units);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchUnitData();
  }, [keyword, refreshAccessToken]);
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Unit Data"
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
              onEdit={() => navigate(`/master/unit/edit/${item.unit_id}`)}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/master/unit/add")}
    />
  );
}

export default UnitList;
