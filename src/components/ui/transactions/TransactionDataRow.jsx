function TransactionDataRow({
  columns = [],
  item,
  index,
  onCheckbox,
  actionCell,
  numericColumns = [],
}) {
  return (
    <tr className="text-center align-middle">
      {columns.map((col, colIndex) => (
        <td
          key={colIndex}
          className={numericColumns.includes(col) ? "text-end" : ""}
        >
          {actionCell ? actionCell(col, item, index) : item[col] || "-"}
        </td>
      ))}
      {onCheckbox && <td>{onCheckbox(item)}</td>}
    </tr>
  );
}

export default TransactionDataRow;
