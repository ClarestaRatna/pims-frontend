import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getInventoryReport, getLocations } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function InventoryReportResult() {
  const [searchParams] = useSearchParams();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [data, setData] = React.useState([]);
  const [locationType, setLocationType] = React.useState(null);
  const [locationName, setLocationName] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  const locationId = searchParams.get("location_id") || "";
  const categoryId = searchParams.get("category_id") || "";
  const productId = searchParams.get("product_id") || "";

  // ambil nama lokasi (buat ditampilkan di ringkasan filter)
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

  // ambil data laporan
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = { location_id: locationId };
        if (categoryId) params.category_id = categoryId;
        if (productId) params.product_id = productId;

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
  }, [locationId, categoryId, productId, refreshAccessToken]);

  const exportPDF = () => {
    window.print();
  };

  if (loading) {
    return <div className="p-5">Loading laporan...</div>;
  }

  const isINT = locationType === "INT";
  const colCount = isINT ? 6 : 5;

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
                <td className="text-secondary pe-3" style={{ backgroundColor: "#eef4ff" }}>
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

export default InventoryReportResult;
