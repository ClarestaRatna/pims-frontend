// import React from "react";
function DataRow({ columns = [], item, onAction }) {
  // ubah boolean ke string
  const renderCell = (col) => {
    const value = item[col];
    if (typeof value === "boolean") {
      return value ? "Active" : "Inactive";
    }
    return value;
  };
  return (
    <tr className="align-top">
      {columns.map((col, index) => (
        <td key={index}>{renderCell(col)}</td>
      ))}
      {onAction && <td>{onAction(item)}</td>}
      {/* saat ada item atau baris data,
      ActionButton baru dibuat (konsep Dynamic Rendering) */}
    </tr>
  );
}
export default DataRow;

// alasan mengapa butuh tambahan props columns.
// kan data row itu untuk satu baris kolom saja. jika dilihat di dummy data, ini berupa object.
// transaksi berbeda mempunyai nama kolom dan jumlah berbeda, itu mengapa kita perlu memanfaatkan mapping
// tapi object tidak bisa memanfaatkan mapping secara langsung, itulah kenapa kita perlu array.
// sehingga dibuatlah array columns sebagai pembuka untuk ambil data dari object
// props item merupakan object per kolom, itu kenapa panggil item[col], biar menampilkan nilai propertinya
