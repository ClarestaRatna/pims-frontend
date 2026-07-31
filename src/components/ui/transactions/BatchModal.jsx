import React from "react";
import AuthContext from "../../../contexts/AuthContext";
import { getAvailableBatches } from "../../../utils/api";
import { alertError } from "../../../utils/alert";

/**
 * Modal untuk memilih batch (GR di lokasi INT) untuk item Delivery Order
 * Satu batch = satu baris GR (gr_detail_id), jumlah ball yang belum ditarik DO akan ditampilkan sebagai Remaining Ball
 * 
 */
function BatchModal({
  show, // true saat user klik "Pilih Batch" di DO
  productId,
  currentDoId, // dikirim saat mode edit, agar qty di DO itu sendiri dianggap available (getAvailableBatches)
  onApply,
  onClose,
  productLabel,
  readOnly, // sembunyikan kolom input & tombol pilih saat mode VIew
}) {
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [batch, setBatch] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [ball, setBall] = React.useState({});

  React.useEffect(() => {
    if (!show || !productId) {
      return;
    }
    const fetchBatches = async () => {
      try {
        setLoading(true);
        // dapat daftar batch GR yang masih tersisa
        const result = await getAvailableBatches(
          productId,
          currentDoId,
          refreshAccessToken,
        );
        setBatch(result.data.batches || []);
        setBall({});
      } catch (error) {
        console.error("Gagal mengambil data batch: " + error.message);
        setBatch([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, [show, productId, refreshAccessToken, currentDoId]);
  if (!show) {
    return null;
  }
  const batchPerBall = (batch) =>
    parseFloat(batch.ball_qty) > 0
      ? parseFloat(batch.total_base_qty) / parseFloat(batch.ball_qty)
      : 0;

  const applyHandler = (batch) => {
    const selectedBall = parseFloat(ball[batch.gr_detail_id]);
    if (!selectedBall || selectedBall <= 0) {
      return alertError("Jumlah ball wajib diisi!");
    }
    if (selectedBall > parseFloat(batch.remaining_ball)) {
      return alertError(
        `Sisa ball tersedia hanya ${parseFloat(batch.remaining_ball)}`,
      );
    }
    const qtyInUnit = selectedBall * parseFloat(batch.qty_per_ball);
    const totalBaseQty = selectedBall * batchPerBall(batch);
    onApply({
      gr_detail_id: batch.gr_detail_id,
      unit_id: batch.unit_id,
      unit_name: batch.unit_name,
      ball_taken: selectedBall,
      qty: qtyInUnit,
      total: totalBaseQty,
    });
    onClose();
  };

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Stok Gudang - {productLabel}</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">
            {loading ? (
              <p className="text-center py-3">Loading data...</p>
            ) : batch.length === 0 ? (
              <p className="text-center text-muted py-3">
                Tidak ada stok tersedia
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover table-bordered text-center align-middle">
                  <thead className="table-primary">
                    <tr>
                      <th>GR No.</th>
                      <th>Qty Per Ball</th>
                      <th>Remaining Ball</th>
                      {!readOnly && <th>Taken Ball Qty</th>}
                      {!readOnly && <th>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {batch.map((b) => (
                      <tr key={b.gr_detail_id}>
                        <td>{b.gr_id}</td>
                        <td>
                          {parseFloat(b.qty_per_ball)}{" "}
                          {b.unit_name.toLowerCase()}
                        </td>
                        <td>{parseFloat(b.remaining_ball).toFixed(2)} ball</td>
                        {!readOnly && (
                          <td style={{ maxWidth: "140px" }}>
                            <input
                              type="number"
                              min="0"
                              max={b.remaining_ball}
                              value={ball[b.gr_detail_id] || ""}
                              className="form-control form-control-sm"
                              onChange={(event) =>
                                setBall((prevBall) => ({
                                  ...prevBall,
                                  [b.gr_detail_id]: event.target.value,
                                }))
                              }
                            />
                          </td>
                        )}
                        {!readOnly && (
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => applyHandler(b)}
                            >
                              Choose
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-danger" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BatchModal;
