import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getCustomers } from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";

function CustomerList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = ["cust_id", "cust_name", "phone", "email", "status"];
  const headers = ["No.", "Name", "Phone", "Email", "Status", "Actions"];

  React.useEffect(() => {
    async function fetchCustomerData() {
      try {
        const result = await getCustomers({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.customers);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchCustomerData();
  }, [keyword, refreshAccessToken]);
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Customer Data"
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
              onView={() => navigate(`/master/customer/view/${item.cust_id}`)}
              onEdit={() => navigate(`/master/customer/edit/${item.cust_id}`)}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/master/customer/add")}
    />
  );
}

export default CustomerList;
