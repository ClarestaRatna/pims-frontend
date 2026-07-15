import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getBlockStockReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function BlockStockResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  //  menampilkan hasil filter dari URL params
  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const categoryName = searchParams.get("category_name") || "All";
  const customerName = searchParams.get("customer_name") || "All";
  const statusLabel = searchParams.get("status_label") || "All";

  const periode =
    fromDate && toDate
      ? `${fromDate} - ${toDate}`
      : fromDate
        ? `From ${fromDate}`
        : toDate
          ? `To ${toDate}`
          : "All";

  // fetch report data
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = {};
        const parameters = [
          "from",
          "to",
          "category_id",
          "product_id",
          "customer_id",
          "status",
        ];
        parameters.forEach((key) => {
          const value = searchParams.get(key);
          if (value) {
            params[key] = value;
          }
        });
        const result = await getBlockStockReport(params, refreshAccessToken);
        setData(result.data.report || []);
      } catch (error) {
        console.error("Gagal mengambil laporan:", error.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [refreshAccessToken, searchParams]);
  const exportPDF = () => {
    window.print();
  };
  if (loading) {
    return <div className="p-5">Loading laporan...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <div className="no-print">
        <FormHeader title="Back to List" />
      </div>
      <div className="print-area">
        <div className="mb-4">
          <table
            className="table table-borderless"
            style={{
              width: "auto",
              marginLeft: "40px",
              fontSize: "1.2rem",
              tableLayout: "auto",
            }}
          >
            <tbody>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Periode
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {periode}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Category
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {categoryName}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Customer
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {customerName}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Status
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {statusLabel}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Grouped by GR */}
        {data.length === 0 ? (
          <p className="text-muted">Tidak ada data ditemukan.</p>
        ) : (
          data.map((group, groupIdx) => (
            <div key={groupIdx} className="mb-5">
              {/* GR header */}
              <div className="fw-bold mb-2">
                {group.gr_id} ({group.gr_date?.split("T")[0] || ""})
              </div>

              <div className="table-responsive" style={{ fontSize: "1.2rem" }}>
                <table className="table table-bordered table-striped table-primary">
                  <thead>
                    <tr
                      style={{ textAlign: "center", verticalAlign: "middle" }}
                    >
                      <th>Product No.</th>
                      <th>Product Name</th>
                      <th>Qty Sales Order</th>
                      <th>Unit</th>
                      <th>Invoice No.</th>
                      <th>Invoice Date</th>
                      <th>Qty</th>
                      <th>Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(group.items || []).map((item, itemIdx) => {
                      const invoices = item.invoices || [];
                      return invoices
                        .map((inv, invIdx) => (
                          <tr key={`${itemIdx}-${invIdx}`}>
                            {/* Product info hanya di baris pertama invoice */}
                            {invIdx === 0 ? (
                              <>
                                <td rowSpan={invoices.length + 1}>
                                  {item.product_id || "-"}
                                </td>
                                <td rowSpan={invoices.length + 1}>
                                  {item.product_name || "-"}
                                </td>
                                <td rowSpan={invoices.length + 1}>
                                  {parseFloat(item.qty_sales_order)?.toFixed(
                                    2,
                                  ) || "-"}
                                </td>
                                <td rowSpan={invoices.length + 1}>
                                  {item.unit_name || "-"}
                                </td>
                              </>
                            ) : null}
                            <td>{inv.invoice_no || "-"}</td>
                            <td>{inv.invoice_date?.split("T")[0] || "-"}</td>
                            <td>{parseFloat(inv.qty)?.toFixed(2) || "-"}</td>
                            <td>
                              {parseFloat(inv.balance)?.toFixed(2) || "-"}
                            </td>
                          </tr>
                        ))
                        .concat(
                          // Baris total qty per item
                          <tr key={`${itemIdx}-total`}>
                            <td></td>
                            <td></td>
                            <td className="fw-bold">
                              {parseFloat(item.total_qty)?.toFixed(2)}
                            </td>
                            <td></td>
                          </tr>,
                        );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Export PDF */}
      <div className="mt-4 no-print">
        <div className="no-print">
          <button
            type="button"
            className="btn btn-primary px-3 py-2"
            onClick={exportPDF}
          >
            Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
export default BlockStockResult;
