import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getPurchasingReport, getFreightReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

const rupiah = (val) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2 }).format(val || 0);

function PurchaseReportResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const reportType = searchParams.get("report_type") || "iv";
  const isFreight = reportType === "freight";

  // menampilkan hasil filter dari URL params
  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const categoryName = searchParams.get("category_name") || "All";
  const supplierName = searchParams.get("supplier_name") || "All";
  const locationName = searchParams.get("location_name") || "All";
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
        if (!isFreight) {
          const params = {};
          const parameters = [
            "from",
            "to",
            "category_id",
            "product_id",
            "supplier_id",
            "location_id",
          ];
          parameters.forEach((key) => {
            const value = searchParams.get(key);
            if (value) {
              params[key] = value;
            }
          });
          const result = await getPurchasingReport(params, refreshAccessToken);
          setData(result.data.report || []);
        } else {
          const params = {};
          const parameter = ["from", "to", "supplier_id"];
          parameter.forEach((key) => {
            const value = searchParams.get(key);
            if (value) {
              params[key] = value;
            }
          });
          const result = await getFreightReport(params, refreshAccessToken);
          setData(result.data.report || []);
        }
      } catch (error) {
        console.error("Gagal mengambil laporan:", error.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [refreshAccessToken, searchParams, isFreight]);

  const grandTotal = data.reduce(
    (sum, row) => sum + (parseFloat(row.total) || 0),
    0,
  );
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
              {!isFreight && (
                <tr>
                  <td
                    className="text-secondary pe-3"
                    style={{ backgroundColor: "#eef4ff" }}
                  >
                    Category
                  </td>
                  <td style={{ backgroundColor: "#eef4ff" }}>
                    : {categoryName}
                  </td>
                </tr>
              )}
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Supplier
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {supplierName}</td>
              </tr>
              {!isFreight && (
                <tr>
                  <td
                    className="text-secondary"
                    style={{ backgroundColor: "#eef4ff" }}
                  >
                    Location
                  </td>
                  <td style={{ backgroundColor: "#eef4ff" }}>
                    : {locationName}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-responsive">
          {isFreight ? (
            <table className="table table-hover table-bordered">
              <thead className="table-primary">
                <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                  <th>No.</th>
                  <th>Freight No.</th>
                  <th>Date</th>
                  <th>Supplier</th>
                  <th>Description</th>
                  <th>Total</th>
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
                    <tr key={index} style={{ verticalAlign: "middle" }}>
                      <td>{index + 1}</td>
                      <td>{row.freight_id || "-"}</td>
                      <td>{row.date?.split("T")[0] || "-"}</td>
                      <td>{row.supplier_name || "-"}</td>
                      <td>{row.description || "-"}</td>
                      <td className="text-end">{rupiah(row.total)}</td>
                    </tr>
                  ))
                )}
                {data.length > 0 && (
                  <tr className="fw-bold">
                    <td colSpan={5}>Grand Total</td>
                    <td className="text-end">{rupiah(grandTotal)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="table table-hover table-bordered">
              <thead className="table-primary">
                <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                  <th>No.</th>
                  <th>Date</th>
                  <th>Invoice No.</th>
                  <th>Supplier</th>
                  <th>Product No.</th>
                  <th>Name</th>
                  <th>Unit</th>
                  <th>Qty</th>
                  <th>Harga</th>
                  <th>Total</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr style={{ verticalAlign: "middle" }}>
                    <td colSpan={11} className="text-center text-muted py-2">
                      Tidak ada data terlampirkan
                    </td>
                  </tr>
                ) : (
                  data.map((row, index) => (
                    <tr key={index} style={{ verticalAlign: "middle" }}>
                      <td>{index + 1}</td>
                      <td>{row.posting_date?.split("T")[0] || "-"}</td>
                      <td>{row.invoice_no || "-"}</td>
                      <td>{row.supplier_name || "-"}</td>
                      <td>{row.product_id || "-"}</td>
                      <td>{row.product_name || "-"}</td>
                      <td>{row.unit_name || "-"}</td>
                      <td className="text-end">{parseFloat(row.invoice_qty) || 0}</td>
                      <td className="text-end">{rupiah(row.invoice_price)}</td>
                      <td className="text-end">{rupiah(row.total)}</td>
                      <td>{row.payment_type || "-"}</td>
                    </tr>
                  ))
                )}
                {data.length > 0 && (
                  <tr className="fw-bold">
                    <td colSpan={9}>Grand Total</td>
                    <td className="text-end">{rupiah(grandTotal)}</td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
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

export default PurchaseReportResult;
