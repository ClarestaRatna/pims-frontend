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
import { deleteGoodsReceiptById, getGoodsReceipt } from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";

function GRList() {
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const userRole = user !== null ? user.role : "";
  const [data, loading, fetchData] = useFetchData(getGoodsReceipt);
  const columns = [
    "gr_id",
    "gr_date",
    "supplier_name",
    "total_weight",
    "location_name",
  ];
  const headers = [
    "No.",
    "Date",
    "Supplier",
    "Total Weight",
    "Location",
    "Actions",
  ];
  const [GRNo, changeGRNumber] = useSearchFilter("gr_number");
  const [date, changeDate] = useSearchFilter("gr_date");
  const [supplier, changeSupplier] = useSearchFilter("gr_supplier");
  const [location, changeLocation] = useSearchFilter("gr_location");
  const filters = {
    gr_id: GRNo,
    gr_date: date,
    supplier_name: supplier,
    location_name: location,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(
    deleteGoodsReceiptById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );

  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }
  return (
    <TablePageLayout
      title="Goods Receipt"
      filterBar={
        <FilterBar
          defaultKeyword={GRNo}
          search={changeGRNumber}
          placeholder="Search No."
          className="filter-bar-4columns"
        >
          <DateFilter value={date} onChange={changeDate} />
          <SelectFilter
            value={supplier}
            onChange={changeSupplier}
            label="Supplier"
            options={data.map((item) => ({
              id: item.supplier_name,
              name: item.supplier_name,
            }))}
          />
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
              // hanya tampil saat role bukan purchasing
              showEdit={userRole !== "purchasing"}
              showDelete={userRole !== "purchasing"}
              onView={() =>
                navigate(
                  `/transactions/goods-receipt/view/${encodeURIComponent(item.gr_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/goods-receipt/edit/${encodeURIComponent(item.gr_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.gr_id, "/goods-receipt")}
            />
          )}
          numericColumns={["total_weight"]}
        />
      }
      onAdd={
        userRole !== "purchasing"
          ? () => navigate("/transactions/goods-receipt/add")
          : null
      }
    />
  );
}

export default GRList;
