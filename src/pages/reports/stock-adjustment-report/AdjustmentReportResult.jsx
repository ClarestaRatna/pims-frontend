import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getStockAdjustmentReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function StockAdjustmentReportResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const categoryName = searchParams.get("category_name") || "All";

  const periode =
    fromDate && toDate
      ? `${fromDate} - ${toDate}`
      : fromDate
        ? `From ${fromDate}`
        : toDate
          ? `To ${toDate}`
          : "All";

  // fetch data report
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = {};
        if (searchParams.get("from")) {
          params.from = searchParams.get("from");
        }
        if (searchParams.get("to")) {
          params.to = searchParams.get("to");
        }
        if (searchParams.get("category_id")) {
          params.category_id = searchParams.get("category_id");
        }
        if (searchParams.get("product_id")) {
          params.product_id = searchParams.get("product_id");
        }
        const result = await getStockAdjustmentReport(
          params,
          refreshAccessToken,
        );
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
            style={{ width: "auto", marginLeft: "40px", fontSize: "1.2rem" }}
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
            </tbody>
          </table>
        </div>

        <div className="table-responsive">
          <table className="table table-hover table-bordered">
            <thead className="table-primary">
              <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                <th>No.</th>
                <th>Date</th>
                <th>Adjustment No.</th>
                <th>Location</th>
                <th>Category</th>
                <th>Product No.</th>
                <th>Name</th>
                <th>Unit</th>
                <th>Current Stock</th>
                <th>Qty Change</th>
                <th>Reason</th>
                <th>Created By</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr style={{ verticalAlign: "middle" }}>
                  <td colSpan={13} className="text-center text-muted py-2">
                    Tidak ada data terlampirkan
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr key={index} style={{ verticalAlign: "middle" }}>
                    <td>{index + 1}</td>
                    <td>{row.adj_date?.split("T")[0] || "-"}</td>
                    <td>{row.adj_id || "-"}</td>
                    <td>{row.location_name || "-"}</td>
                    <td>{row.category_name || "-"}</td>
                    <td>{row.product_id || "-"}</td>
                    <td>{row.product_name || "-"}</td>
                    <td>{row.unit_name || "-"}</td>
                    <td className="text-end">
                      {parseFloat(row.current_stock) ?? "-"}
                    </td>
                    <td className="text-end">
                      {parseFloat(row.qty_change) ?? "-"}
                    </td>
                    <td>{row.reason || "-"}</td>
                    <td>{row.created_by || "-"}</td>
                    <td>{row.created_at?.split("T")[0] || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 no-print">
        <button
          type="button"
          className="btn btn-primary px-3 py-2"
          onClick={exportPDF}
        >
          Export PDF
        </button>
      </div>
    </div>
  );
}

export default StockAdjustmentReportResult;
