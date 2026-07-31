import React from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getAuditTrailReport } from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";

function AuditTrailResult() {
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [searchParams] = useSearchParams();
  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";
  const entityType = searchParams.get("entity_type") || "All";
  const actor = searchParams.get("actor") || "All";

  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const periode =
    fromDate && toDate
      ? `${fromDate} - ${toDate}`
      : fromDate
        ? `From ${fromDate}`
        : toDate
          ? `To ${toDate}`
          : "All";

  // fetch data
  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const params = {};
        if (searchParams.get("from")) params.from = searchParams.get("from");
        if (searchParams.get("to")) params.to = searchParams.get("to");
        if (searchParams.get("entity_type"))
          params.entity_type = searchParams.get("entity_type");
        if (searchParams.get("actor")) params.actor = searchParams.get("actor");

        const result = await getAuditTrailReport(params, refreshAccessToken);
        setData(result.data.auditTrail || []);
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

  // label & warna badge per jenis aksi
  const actionBadge = (action) => {
    const map = {
      Save: "bg-success",
      Edit: "bg-warning text-dark",
      Delete: "bg-danger",
    };
    return (
      <span className={`badge ${map[action] || "bg-secondary"}`}>{action}</span>
    );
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
                  Transaction Type
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {entityType}</td>
              </tr>
              <tr>
                <td
                  className="text-secondary pe-3"
                  style={{ backgroundColor: "#eef4ff" }}
                >
                  Dilakukan Oleh
                </td>
                <td style={{ backgroundColor: "#eef4ff" }}>: {actor}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="table-responsive">
          <table className="table table-hover border">
            <thead className="table-primary">
              <tr style={{ textAlign: "center", verticalAlign: "middle" }}>
                <th>Tanggal Aktivitas</th>
                <th>Transaction Type</th>
                <th>Nomor Transaksi</th>
                <th>Dilakukan Oleh</th>
                <th>Jenis Perbuatan</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr style={{ verticalAlign: "middle" }}>
                  <td colSpan={5} className="text-center text-muted py-2">
                    Tidak ada data terlampirkan
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr key={index} style={{ textAlign: "center" }}>
                    <td>{row.activity_date || "-"}</td>
                    <td>{row.entity_type || "-"}</td>
                    <td>{row.entity_id || "-"}</td>
                    <td>{row.actor || "-"}</td>
                    <td>{actionBadge(row.action)}</td>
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

export default AuditTrailResult;
