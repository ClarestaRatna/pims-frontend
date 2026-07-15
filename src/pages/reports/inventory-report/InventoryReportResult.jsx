import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getInventoryReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function InventoryReportResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const type = searchParams.get("type") || "INT";
  const isINT = type === "INT";

  // menampilkan hasil filter dari URL params
  const categoryName = searchParams.get("category_name") || "All";
  const supplierName = searchParams.get("supplier_name") || "All";
  const locationName = searchParams.get("location_name") || "All";

  // fetch report data
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = { type };
        const parameters = [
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
        const result = await getInventoryReport(params, refreshAccessToken);
        setData(result.data.report || []);
      } catch (error) {
        console.error("Gagal mengambil laporan:", error.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [refreshAccessToken, searchParams, type]);

  const exportPDF = () => {
    window.print();
  };
  if (loading) {
    return <div className="p-5">Loading laporan...</div>;
  }

  return (
    <div className="container-fluid p-4">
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
                  Lokasi
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {type}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3 "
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
                  Supplier
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {supplierName}</td>
              </tr>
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

        <div className="table-responsive" style={{ fontSize: "1.2rem" }}>
          <table className="table table-bordered table-striped table-primary">
            <thead>
              <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                <th>No.</th>
                <th>Product No.</th>
                <th>Name</th>
                {isINT ? (
                  <>
                    <th>Qty Bal.</th>
                    <th>@</th>
                    <th></th>
                  </>
                ) : (
                  <>
                    <th>Qty</th>
                    <th></th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                  <td
                    colSpan={isINT ? 6 : 5}
                    className="text-center text-muted py-2"
                  >
                    Tidak ada data terlampirkan
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr
                    key={index}
                    style={{ textAlign: "center", verticalAlign: "middle" }}
                  >
                    <td>{index + 1}</td>
                    <td>{row.product_id || "-"}</td>
                    <td>{row.product_name || "-"}</td>
                    {isINT ? (
                      <>
                        <td>{parseFloat(row.qty_bal) || 0}</td>
                        <td>{parseFloat(row.qty_per_ball) || 0}</td>
                        <td>{row.unit_name || "-"}</td>
                      </>
                    ) : (
                      <>
                        <td>{parseFloat(row.qty) || 0}</td>
                        <td>{row.unit_name || "-"}</td>
                      </>
                    )}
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
export default InventoryReportResult;
