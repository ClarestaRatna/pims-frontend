import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import dataFilter from "../../../dataFilter";
import DateFilter from "../../../components/ui/DateFilter";
import SelectFilter from "../../../components/ui/SelectFilter";
import { useNavigate } from "react-router-dom";
import {
  deletePurchaseRequisitionById,
  getPurchaseRequisitions,
} from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useDeleteData from "../../../hooks/useDeleteData";
import useSearchFilter from "../../../hooks/useSearchFilter";

function PRList() {
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [PRNo, changePRNumber] = useSearchFilter("pr_number");
  const [date, changeDate] = useSearchFilter("pr_date");
  const [statusPR, changeStatusPR] = useSearchFilter("pr_status");

  const columns = ["pr_id", "request_date", "status"];
  const headers = ["No.", "Date", "Status", "Actions"];

  React.useEffect(() => {
    async function fetchRequisitionData() {
      try {
        const result = await getPurchaseRequisitions({}, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.pr);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchRequisitionData();
  }, [refreshAccessToken]);

  const filters = {
    pr_id: PRNo,
    request_date: date,
    status: statusPR,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(
    deletePurchaseRequisitionById,
    (deletedId) =>
      setData((previous) =>
        previous.filter((item) => item.pr_id !== deletedId),
      ),
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Purchase Requisition"
      filterBar={
        <FilterBar
          defaultKeyword={PRNo}
          search={(value) => changePRNumber(value)}
          placeholder="Search No."
        >
          <DateFilter value={date} onChange={(value) => changeDate(value)} />
          <SelectFilter
            value={statusPR}
            onChange={(value) => changeStatusPR(value)}
            label="Status"
            options={[
              { id: "pending", name: "Pending" },
              { id: "completed", name: "Completed" },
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
              showEdit={item.status === "pending"}
              showDelete={item.status === "pending"}
              onView={() =>
                navigate(
                  `/transactions/purchase-requisition/view/${encodeURIComponent(item.pr_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/purchase-requisition/edit/${encodeURIComponent(item.pr_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.pr_id)}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/transactions/purchase-requisition/add")}
    />
  );
}

export default PRList;
