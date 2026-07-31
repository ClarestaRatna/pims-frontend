import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getInventoryLedgerReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function InventoryLedgerResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const locationName =
    searchParams.get("location_name") || searchParams.get("location_id") || "-";
  const productIdLabel = searchParams.get("product_id_label") || "All";
  const productNameLabel = searchParams.get("product_name_label") || "";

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
        if (searchParams.get("from")) params.from = searchParams.get("from");
        if (searchParams.get("to")) params.to = searchParams.get("to");
        if (searchParams.get("category_id"))
          params.category_id = searchParams.get("category_id");
        if (searchParams.get("product_id"))
          params.product_id = searchParams.get("product_id");
        if (searchParams.get("location_id"))
          params.location_id = searchParams.get("location_id");

        const result = await getInventoryLedgerReport(
          params,
          refreshAccessToken,
        );
        setData(result.data.ledger || []);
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
                  Product No.
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>
                  : {productIdLabel}
                </td>
              </tr>
              {productNameLabel && (
                <tr>
                  <td
                    className="text-secondary pe-3"
                    style={{ backgroundColor: "#eef4ff" }}
                  >
                    Product Name
                  </td>
                  <td style={{ backgroundColor: "#eef4ff" }}>
                    : {productNameLabel}
                  </td>
                </tr>
              )}
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Location
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {locationName}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="table-responsive">
          <table className="table table-hover table-bordered">
            <thead className="table-primary">
              <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                <th>Date</th>
                <th>Product No.</th>
                <th>Reference No.</th>
                <th>Qty In</th>
                <th>Qty Out</th>
                <th>Qty Balance</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr style={{ verticalAlign: "middle" }}>
                  <td colSpan={6} className="text-center text-muted py-2">
                    Tidak ada data terlampirkan
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr key={index}>
                    <td>{row.trans_date || ""}</td>
                    <td>{row.product_id || ""}</td>
                    <td>{row.ref_id || "Opening Balance"}</td>
                    <td className="text-end">
                      {parseFloat(row.qty_in) > 0
                        ? parseFloat(row.qty_in).toLocaleString("id-ID")
                        : ""}
                    </td>
                    <td className="text-end">
                      {parseFloat(row.qty_out) > 0
                        ? parseFloat(row.qty_out).toLocaleString("id-ID")
                        : ""}
                    </td>
                    <td className="text-end">
                      {parseFloat(row.qty_balance).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export PDF */}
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

export default InventoryLedgerResult;
