import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import useSearchFilter from "../../../hooks/useSearchFilter";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import dataFilter from "../../../dataFilter";
import DateFilter from "../../../components/ui/DateFilter";
import SelectFilter from "../../../components/ui/SelectFilter";
import { useNavigate } from "react-router-dom";
import useFetchData from "../../../hooks/useFetchData";
import {
  deleteStockAdjustmentById,
  getStockAdjustment,
} from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";
import AuthContext from "../../../contexts/AuthContext";

function SAList() {
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const [data, loading, fetchData] = useFetchData(getStockAdjustment);
  const columns = ["adj_id", "adj_date", "location_name", "reason"];
  const headers = ["No.", "Date", "Location", "Reason", "Actions"];

  const [adjNo, changeAdjNumber] = useSearchFilter("adj_number");
  const [date, changeDate] = useSearchFilter("adj_date");
  const [location, changeLocation] = useSearchFilter("adj_location");
  const filters = {
    adj_id: adjNo,
    adj_date: date,
    location_name: location,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(
    deleteStockAdjustmentById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Stock Adjustment"
      filterBar={
        <FilterBar
          defaultKeyword={adjNo}
          search={changeAdjNumber}
          placeholder="Search No."
        >
          <DateFilter value={date} onChange={changeDate} />
          <SelectFilter
            value={location}
            onChange={changeLocation}
            label="Location"
            options={data.map((item) => ({
              id: item.location_name,
              name: item.location_name,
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
                  `/transactions/stock-adjustment/view/${encodeURIComponent(item.adj_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/stock-adjustment/edit/${encodeURIComponent(item.adj_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.adj_id, "/stock-adjustment")}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/transactions/stock-adjustment/add")}
    />
  );
}

export default SAList;
