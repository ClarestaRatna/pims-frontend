import React from "react";
import AuthContext from "../../../contexts/AuthContext";
import { getStockBalance } from "../../../utils/api";
import ExcelJS from "exceljs"; // kebutuhan ekspor excel
import BatchModal from "../../../components/ui/transactions/BatchModal";

// mengurutkan data berdasarkan nomor atau nama produk
const sortOptions = [
  { value: "product_id", label: "Product No." },
  { value: "product_name", label: "Name" },
];

function StockBalance() {
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [sortBy, setSortBy] = React.useState("");

  const [showModal, setShowModal] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState(null);

  const openBatchModal = (row) => {
    setSelectedProduct(row);
    setShowModal(true);
  };
  const closeBatchModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  // fetch data
  React.useEffect(() => {
    const fetchStockBalance = async () => {
      try {
        setLoading(true);
        const result = await getStockBalance(refreshAccessToken);
        setData(result.data.stockBalance || []);
      } catch (error) {
        console.error("Gagal mengambil stock balance:", error.message);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStockBalance();
  }, [refreshAccessToken]);

  // Sort data
  const sortedData = React.useMemo(() => {
    if (!sortBy) {
      return data;
    }
    return [...data].sort((currentRow, nextRow) => {
      const currentValue = String(currentRow[sortBy] || "");
      const nextValue = String(nextRow[sortBy] || "");
      return currentValue.localeCompare(nextValue);
    });
  }, [data, sortBy]);

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Stock Balance");

    worksheet.columns = [
      { header: "No.", key: "no", width: 5 },
      { header: "Product No.", key: "product_id", width: 15 },
      { header: "Name", key: "product_name", width: 30 },
      { header: "Category", key: "category", width: 15 },
      { header: "JNJ", key: "jnj", width: 10 },
      { header: "INT", key: "int", width: 10 },
      { header: "OnPO", key: "on_po", width: 10 },
      { header: "OnSO", key: "on_so", width: 10 },
      { header: "Total", key: "total", width: 10 },
      { header: "", key: "base_unit", width: 12 },
    ];

    sortedData.forEach((row, index) => {
      worksheet.addRow({
        no: index + 1,
        product_id: row.product_id,
        product_name: row.product_name,
        category: row.category,
        jnj: parseFloat(row.jnj) || 0,
        int: parseFloat(row.int) || 0,
        on_po: parseFloat(row.on_po) || 0,
        on_so: parseFloat(row.on_so) || 0,
        total: parseFloat(row.total) || 0,
        base_unit: row.base_unit || "-",
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "stock_balance.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Stock Balance</h4>
      {/* Controls */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <span className="text-secondary">Sort By:</span>
        <select
          className="form-select"
          style={{ width: "200px" }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="">Select</option>
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-primary"
          onClick={exportToExcel}
        >
          Export to Excel
        </button>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover table-bordered">
          <thead className="table-primary">
            <tr
              style={{
                textAlign: "center",
                verticalAlign: "middle",
                cursor: "pointer",
              }}
            >
              <th>Product No.</th>
              <th>Name</th>
              <th>Category</th>
              <th title="Jumlah stok di toko (JNJ)">JNJ</th>
              <th title="Jumlah stok di gudang (INT)">INT</th>
              <th title="Jumlah stok dalam proses pemesanan">OnPO</th>
              <th title="Jumlah stok yang dipesan">OnSO</th>
              <th title="Total keseluruhan stok (JNJ + INT)">Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sortedData.length === 0 ? (
              <tr style={{ verticalAlign: "middle" }}>
                <td colSpan={8} className="text-center text-muted py-4">
                  Tidak ada data
                </td>
              </tr>
            ) : (
              sortedData.map((row, idx) => (
                <tr key={idx} style={{ verticalAlign: "middle" }}>
                  <td>{row.product_id || "-"}</td>
                  <td>{row.product_name || "-"}</td>
                  <td>{row.category || "-"}</td>
                  <td className="text-end">
                    {parseFloat(row.jnj).toLocaleString("id-ID")}
                  </td>
                  <td className="text-end">
                    {parseFloat(row.int) > 0 ? (
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        onClick={() => openBatchModal(row)}
                      >
                        {parseFloat(row.int).toLocaleString("id-ID")}
                      </button>
                    ) : (
                      parseFloat(row.int).toLocaleString("id-ID")
                    )}
                  </td>
                  <td className="text-end">
                    {parseFloat(row.on_po).toLocaleString("id-ID")}
                  </td>
                  <td className="text-end">
                    {parseFloat(row.on_so).toLocaleString("id-ID")}
                  </td>
                  <td className="text-end">
                    {parseFloat(row.total).toLocaleString("id-ID")}
                  </td>
                  <td>{row.base_unit || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {showModal && selectedProduct && (
        <BatchModal
          show={showModal}
          productId={selectedProduct.product_id}
          currentDoId={null}
          onApply={() => {}}
          onClose={closeBatchModal}
          productLabel={selectedProduct.product_name}
          readOnly={true}
        />
      )}
    </div>
  );
}

export default StockBalance;
