import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getSuppliers } from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";

function SupplierList() {
  const navigate = useNavigate();
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = [
    "supplier_id",
    "supplier_name",
    "phone",
    "email",
    "purchase_moq",
    "lead_time_days",
    "status",
  ];
  const headers = [
    "No.",
    "Name",
    "Phone (PIC)",
    "Email",
    "Purchase MOQ",
    "Lead Time Days",
    "Status",
    "Actions",
  ];

  React.useEffect(() => {
    async function fetchSupplierData() {
      try {
        const result = await getSuppliers({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.suppliers);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSupplierData();
  }, [keyword, refreshAccessToken]);

  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Supplier Data"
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
              showView={true}
              showEdit={true}
              onView={() =>
                navigate(`/master/supplier/view/${item.supplier_id}`)
              }
              onEdit={() =>
                navigate(`/master/supplier/edit/${item.supplier_id}`)
              }
            />
          )}
          numericColumns={["purchase_moq", "lead_time_days"]}
        />
      }
      onAdd={() => navigate("/master/supplier/add")}
    />
  );
}

export default SupplierList;
