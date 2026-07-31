import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import dataFilter from "../../../dataFilter";
import DateFilter from "../../../components/ui/DateFilter";
import SelectFilter from "../../../components/ui/SelectFilter";
import { useNavigate } from "react-router-dom";
import useFetchData from "../../../hooks/useFetchData";
import { deleteDeliveryOrderById, getDeliveryOrder } from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";

function DOList() {
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const userRole = user !== null ? user.role : "";
  const navigate = useNavigate();
  const [data, loading, fetchData] = useFetchData(getDeliveryOrder);
  const columns = ["do_id", "do_date", "location_name"];
  const headers = ["No.", "Date", "Location", "Actions"];
  const [DONo, changeDONumber] = useSearchFilter("do_number");
  const [date, changeDate] = useSearchFilter("do_date");
  const [location, changeLocation] = useSearchFilter("do_location");
  const filters = {
    do_id: DONo,
    do_date: date,
    location_name: location,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(
    deleteDeliveryOrderById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Delivery Order"
      filterBar={
        <FilterBar
          defaultKeyword={DONo}
          search={changeDONumber}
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
              showEdit={userRole !== "toko"}
              showDelete={userRole !== "toko"}
              onView={() =>
                navigate(
                  `/transactions/delivery-order/view/${encodeURIComponent(item.do_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/delivery-order/edit/${encodeURIComponent(item.do_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.do_id, "/delivery-order")}
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={
        userRole !== "toko"
          ? () => navigate("/transactions/delivery-order/add")
          : null
      }
    />
  );
}

export default DOList;
