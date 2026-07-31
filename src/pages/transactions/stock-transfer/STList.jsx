import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import useSearchFilter from "../../../hooks/useSearchFilter";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import dataFilter from "../../../dataFilter";
import DateFilter from "../../../components/ui/DateFilter";
import { useNavigate } from "react-router-dom";
import useDeleteData from "../../../hooks/useDeleteData";
import useFetchData from "../../../hooks/useFetchData";
import { deleteStockTransferById, getStockTransfer } from "../../../utils/api";
import SelectFilter from "../../../components/ui/SelectFilter";
import AuthContext from "../../../contexts/AuthContext";

function STList() {
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const [data, loading, fetchData] = useFetchData(getStockTransfer);
  const columns = [
    "st_id",
    "transfer_date",
    "do_id",
    "from_loc_name",
    "to_loc_name",
  ];
  const headers = [
    "No.",
    "Date",
    "Delivery Order No.",
    "From",
    "To",
    "Actions",
  ];
  const [STNo, changeSTNumber] = useSearchFilter("st_number");
  const [date, changeDate] = useSearchFilter("st_date");
  const [DONo, changeDONumber] = useSearchFilter("do_number");
  const filters = {
    st_id: STNo,
    transfer_date: date,
    do_id: DONo,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(
    deleteStockTransferById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Stock Transfer"
      filterBar={
        <FilterBar
          defaultKeyword={STNo}
          search={changeSTNumber}
          placeholder="Search No."
        >
          <DateFilter value={date} onChange={changeDate} />
          <SelectFilter
            value={DONo}
            onChange={changeDONumber}
            label="DO No."
            options={data.map((item) => ({
              id: item.do_id,
              name: item.do_id,
            }))}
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
              showEdit={true}
              showDelete={true}
              onView={() =>
                navigate(
                  `/transactions/stock-transfer/view/${encodeURIComponent(item.st_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/stock-transfer/edit/${encodeURIComponent(item.st_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.st_id, "/stock-transfer")}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/transactions/stock-transfer/add")}
    />
  );
}

export default STList;
