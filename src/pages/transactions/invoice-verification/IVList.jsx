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
  deleteInvoiceVerificationById,
  getInvoiceVerification,
} from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";
import AuthContext from "../../../contexts/AuthContext";

function IVList() {
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);
  const [data, loading, fetchData] = useFetchData(getInvoiceVerification);
  const columns = [
    "iv_id",
    "invoice_no",
    "posting_date",
    "supplier_name",
    "total_invoice",
    "total_freight",
  ];
  const headers = [
    "No.",
    "Invoice No.",
    "Date",
    "Supplier",
    "Total Invoice",
    "Total Freight",
    "Actions",
  ];
  const [IVNo, changeIVNumber] = useSearchFilter("iv_number");
  const [date, changeDate] = useSearchFilter("iv_date");
  const [supplier, changeSupplier] = useSearchFilter("iv_supplier");
  // object yang berisi nilai-nilai pencarian yang diketik
  const filters = {
    iv_id: IVNo,
    posting_date: date,
    supplier_name: supplier,
  };

  // hasil setelah disaring
  const filteredData = dataFilter(data, filters).map((item) => ({
    ...item,
    total_invoice: new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(item.total_invoice ?? 0),
    total_freight: new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(item.total_freight ?? 0),
  }));

  const deleteHandler = useDeleteData(
    deleteInvoiceVerificationById,
    fetchData,
    refreshAccessToken,
    user?.username || user?.name || "",
  );
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="Invoice Verification"
      filterBar={
        <FilterBar
          defaultKeyword={IVNo}
          search={changeIVNumber}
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
              showDelete={true}
              onView={() =>
                navigate(
                  `/transactions/invoice-verification/view/${encodeURIComponent(item.iv_id)}`,
                )
              }
              onDelete={() =>
                deleteHandler(item.iv_id, "/invoice-verification")
              }
            />
          )}
          numericColumns={["total_invoice", "total_freight"]}
        />
      }
      onAdd={() => navigate("/transactions/invoice-verification/add")}
    />
  );
}

export default IVList;
