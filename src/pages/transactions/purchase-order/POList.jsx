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
  cancelPurchaseOrderById,
  deletePurchaseOrderById,
  getPurchaseOrders,
} from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";

function POList() {
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const userRole = user !== null ? user.role : "";
  const navigate = useNavigate();
  const [data, loading, fetchData] = useFetchData(getPurchaseOrders);
  const columns = [
    "po_id",
    "po_date",
    "supplier_name",
    "expected_arrival_date",
    "total_weight",
    "grand_total",
    "payment_type",
    "po_status",
  ];
  const headers = [
    "No.",
    "Date",
    "Supplier",
    "Expected Arrival Date",
    "Total Weight",
    "Grand Total",
    "Payment Type",
    "Status",
    "Actions",
  ];
  const [PONo, changePONumber] = useSearchFilter("po_number");
  const [date, changeDate] = useSearchFilter("po_date");
  const [supplier, changeSupplier] = useSearchFilter("po_supplier");
  const [statusPO, changeStatusPO] = useSearchFilter("po_status");
  const filters = {
    po_id: PONo,
    po_date: date,
    supplier_name: supplier,
    po_status: statusPO,
  };
  const filteredData = dataFilter(data, filters).map((item) => ({
    ...item,
    grand_total: new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(item.grand_total),
    po_status: item.po_status
      ? item.po_status.charAt(0).toUpperCase() + item.po_status.slice(1)
      : "-",
  }));
  const cancelHandler = async (po_id) => {
    try {
      await cancelPurchaseOrderById(po_id, refreshAccessToken);
      await alertSuccess("Purchase Order berhasil dibatalkan");
      fetchData();
    } catch (error) {
      alertError("Terjadi kesalahan: " + error.message);
    }
  };
  const deleteHandler = useDeleteData(
    deletePurchaseOrderById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Purchase Order"
      filterBar={
        <FilterBar
          defaultKeyword={PONo}
          search={changePONumber}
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
            value={statusPO}
            onChange={changeStatusPO}
            label="Status"
            options={data.map((item) => ({
              id: item.po_status,
              name: item.po_status,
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
              showEdit={
                userRole !== "inventory" &&
                item.po_status?.toLowerCase() !== "completed" &&
                item.po_status?.toLowerCase() !== "canceled"
              }
              showDelete={
                userRole !== "inventory" &&
                item.po_status?.toLowerCase() !== "completed" &&
                item.po_status?.toLowerCase() !== "canceled"
              }
              showCancel={
                userRole !== "inventory" &&
                item.po_status?.toLowerCase() === "open"
              }
              onView={() =>
                navigate(
                  `/transactions/purchase-order/view/${encodeURIComponent(item.po_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/purchase-order/edit/${encodeURIComponent(item.po_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.po_id, "/purchase-order")}
              onCancel={() => cancelHandler(item.po_id)}
            />
          )}
          numericColumns={["total_weight", "grand_total"]}
        />
      }
      onAdd={
        userRole !== "inventory"
          ? () => navigate("/transactions/purchase-order/add")
          : null
      }
    />
  );
}

export default POList;
