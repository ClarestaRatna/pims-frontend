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
      ActionButton baru dibuat */}
    </tr>
  );
}
export default DataRow;
