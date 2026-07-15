// import React from "react";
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
import { deleteInvoiceById, getInvoices } from "../../../utils/api";
import useDeleteData from "../../../hooks/useDeleteData";

function InvoiceList() {
  const navigate = useNavigate();

  const [data, loading, fetchData] = useFetchData(getInvoices);
  const columns = [
    "invoice_id",
    "invoice_date",
    "cust_name",
    "payment_type",
    "grand_total",
  ];
  const headers = [
    "No.",
    "Date",
    "Customer",
    "Payment",
    "Grand Total",
    "Actions",
  ];
  const [InvNo, changeInvNumber] = useSearchFilter("inv_number");
  const [date, changeDate] = useSearchFilter("inv_date");
  const [customer, changeCustomer] = useSearchFilter("inv_customer");
  const [payment, changePayment] = useSearchFilter("payment");
  const filters = {
    invoice_id: InvNo,
    invoice_date: date,
    cust_name: customer,
    payment_type: payment,
  };
  const filteredData = dataFilter(data, filters);
  const deleteHandler = useDeleteData(deleteInvoiceById, fetchData);
  if (loading) {
    return <p className="p-5">Loading data...</p>;
  }

  return (
    <TablePageLayout
      title="Invoice"
      filterBar={
        <FilterBar
          defaultKeyword={InvNo}
          search={changeInvNumber}
          placeholder="Search No."
        >
          <DateFilter value={date} onChange={changeDate} />
          <SelectFilter
            value={customer}
            onChange={changeCustomer}
            label="Customer"
            options={data.map((item) => ({
              id: item.cust_name,
              name: item.cust_name,
            }))}
          />
          <SelectFilter
            value={payment}
            onChange={changePayment}
            label="Payment"
            options={data.map((item) => ({
              id: item.payment_type,
              name: item.payment_type,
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
                  `/transactions/invoice/view/${encodeURIComponent(item.invoice_id)}`,
                )
              }
              onEdit={() =>
                navigate(
                  `/transactions/invoice/edit/${encodeURIComponent(item.invoice_id)}`,
                )
              }
              onDelete={() => deleteHandler(item.invoice_id, "/invoice")}
            />
          )}
        />
      }
      onAdd={() => navigate("/transactions/invoice/add")}
    />
  );
}
export default InvoiceList;
