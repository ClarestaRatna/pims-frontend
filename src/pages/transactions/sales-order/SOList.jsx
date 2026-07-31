import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import AuthContext from "../../../contexts/AuthContext";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import dataFilter from "../../../dataFilter";
import DateFilter from "../../../components/ui/DateFilter";
import SelectFilter from "../../../components/ui/SelectFilter";
import { useNavigate } from "react-router-dom";
import { deleteSalesOrderById, getSalesOrder } from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";
import useSearchFilter from "../../../hooks/useSearchFilter";

function SOList() {
  const navigate = useNavigate();
  const { user, refreshAccessToken } = React.useContext(AuthContext);
  const userRole = user !== null ? user.role : "";
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [SONo, setSONo] = useSearchFilter("so_number");
  const [date, setDate] = useSearchFilter("so_date");
  const [customer, setCustomer] = useSearchFilter("so_customer");
  const [statusSO, setStatusSO] = useSearchFilter("so_status");

  const columns = ["so_id", "so_date", "cust_name", "status"];
  const headers = ["No.", "Date", "Customer", "Status", "Actions"];

  React.useEffect(() => {
    async function fetchSOData() {
      try {
        const result = await getSalesOrder({}, refreshAccessToken);
        if (result.status === "success") setData(result.data.so);
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSOData();
  }, [refreshAccessToken]);

  const filteredData = dataFilter(data, {
    so_id: SONo,
    so_date: date,
    cust_name: customer,
    status: statusSO,
  });

  const deleteHandler = useDeleteData(
    deleteSalesOrderById,
    (deletedId) =>
      setData((prev) => prev.filter((item) => item.so_id !== deletedId)),
    refreshAccessToken,
    user?.username || user?.name || "",
  );

  if (loading) return <div className="p-5">Loading data...</div>;

  const canModify = userRole !== "purchasing" && userRole !== "inventory";

  return (
    <TablePageLayout
      title="Sales Order"
      filterBar={
        <FilterBar
          defaultKeyword={SONo}
          search={(v) => setSONo(v)}
          placeholder="Search No."
        >
          <DateFilter value={date} onChange={(v) => setDate(v)} />
          <SelectFilter
            value={customer}
            onChange={(v) => setCustomer(v)}
            label="Customer"
            options={data.map((item) => ({
              id: item.cust_name,
              name: item.cust_name,
            }))}
          />
          <SelectFilter
            value={statusSO}
            onChange={(v) => setStatusSO(v)}
            label="Status"
            options={[
              { id: "pending", name: "Pending" },
              { id: "partially ship", name: "Partially Ship" },
              { id: "closed", name: "Closed" },
            ]}
          />
        </FilterBar>
      }
      table={
        <DataTable
          headers={headers}
          data={filteredData}
          columns={columns}
          onAction={(item) => (
            <ActionButton
              showView={true}
              showEdit={canModify && item.status === "pending"}
              showDelete={canModify && item.status === "pending"}
              onView={() =>
                navigate(
                  `/transactions/sales-order/view/${encodeURIComponent(item.so_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/sales-order/edit/${encodeURIComponent(item.so_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.so_id)}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={canModify ? () => navigate("/transactions/sales-order/add") : null}
    />
  );
}

export default SOList;
