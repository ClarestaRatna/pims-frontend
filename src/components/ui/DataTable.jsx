// Tabel di list transaksi
import DataRow from "./DataRow";
function DataTable({ headers, data, columns, onAction, numericColumns = [] }) {
  return (
    <table className="table table-hover table-bordered">
      <thead className="table-primary">
        <tr className="align-top">
          {/* Perulangan untuk Header */}
          {headers.map((header, index) => (
            <th key={index}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody className="table-light table-hover">
        {/* Perulangan untuk Baris Data */}
        {data.map((item, index) => (
          <DataRow
            key={index}
            item={item}
            columns={columns}
            onAction={onAction}
            numericColumns={numericColumns}
          />
        ))}
      </tbody>
    </table>
  );
}

export default DataTable;
