import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getInventoryReport, getLocations } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

const rupiah = (val) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2 }).format(val || 0);

function InventoryReportResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [locationType, setLocationType] = React.useState(null);
  const [locationName, setLocationName] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  // query parameter
  const locationId = searchParams.get("location_id") || "";
  const categoryId = searchParams.get("category_id") || "";
  const productId = searchParams.get("product_id") || "";
  const basedOn = searchParams.get("based_on") || "stock";
  const isStockValue = basedOn === "stock_value";

  // fetch nama lokasi
  React.useEffect(() => {
    const fetchLocationName = async () => {
      try {
        const result = await getLocations({}, refreshAccessToken);
        const found = (result.data.locations || []).find(
          (loc) => loc.location_id === locationId,
        );
        setLocationName(found ? found.location_name : locationId);
      } catch (error) {
        console.error("Gagal mengambil nama lokasi:", error.message);
        setLocationName(locationId);
      }
    };
    if (locationId) {
      fetchLocationName();
    }
  }, [locationId, refreshAccessToken]);

  // fetch data
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = { location_id: locationId, based_on: basedOn };
        if (categoryId) {
          params.category_id = categoryId;
        }
        if (productId) {
          params.product_id = productId;
        }
        const result = await getInventoryReport(params, refreshAccessToken);
        setLocationType(result.data.locationType);
        setData(result.data.rows || []);
      } catch (error) {
        console.error("Gagal mengambil laporan:", error.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    if (locationId) {
      fetchReport();
    }
  }, [locationId, categoryId, productId, basedOn, refreshAccessToken]);
  const grandTotal = React.useMemo(
    () => data.reduce((sum, row) => sum + (parseFloat(row.total) || 0), 0),
    [data],
  );
  const exportPDF = () => {
    window.print();
  };
  if (loading) {
    return <div className="p-5">Loading laporan...</div>;
  }
  const isINT = locationType === "INT";
  // jumlah kolom untuk colSpan pesan "Tidak ada data"
  const colCount = (isINT ? 6 : 5) + (isStockValue ? 1 : 0);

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
                  Location
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {locationName}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Based On
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>
                  : {isStockValue ? "Stock Value" : "Stock"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="table-responsive">
          <table className="table table-hover table-bordered">
            <thead className="table-primary">
              <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                <th>No.</th>
                <th>Product No.</th>
                <th>Name</th>
                {isINT ? (
                  <>
                    <th className="text-end">Qty Ball</th>
                    <th className="text-end">Qty per Ball</th>
                  </>
                ) : (
                  <th className="text-end">Qty</th>
                )}
                <th>Unit</th>
                {isStockValue && <th className="text-end">Total</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr style={{ verticalAlign: "middle" }}>
                  <td
                    colSpan={colCount}
                    className="text-center text-muted py-2"
                  >
                    Tidak ada data terlampirkan
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr key={index} style={{ verticalAlign: "middle" }}>
                    <td className="text-center">{index + 1}</td>
                    <td>{row.product_id || "-"}</td>
                    <td>{row.product_name || "-"}</td>
                    {isINT ? (
                      <>
                        <td className="text-end">
                          {parseFloat(row.qty_ball) || 0}
                        </td>
                        <td className="text-end">
                          {parseFloat(row.qty_per_ball) || 0}
                        </td>
                      </>
                    ) : (
                      <td className="text-end">{parseFloat(row.qty) || 0}</td>
                    )}
                    <td>{row.unit_name || "-"}</td>
                    {isStockValue && (
                      <td className="text-end">{rupiah(row.total)}</td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
            {isStockValue && data.length > 0 && (
              <tfoot>
                <tr className="fw-bold">
                  <td colSpan={colCount - 1} className="text-end">
                    Grand Total
                  </td>
                  <td className="text-end">{rupiah(grandTotal)}</td>
                </tr>
              </tfoot>
            )}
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

export default InventoryReportResult;
