import TransactionDataRow from "./TransactionDataRow";

function TransactionDataTable({
  columns = [],
  onCheckbox,
  headers = [],
  dataItems = [],
  value,
  label,
  actionCell,
  message,
  numericColumns = [],
}) {
  return (
    <div className="table-responsive table-bordered rounded bg-white">
      <table className="table table-hover text-center align-middle mb-0">
        <thead
          className="table-light text-secondary"
          style={{
            verticalAlign: "middle",
          }}
        >
          <tr>
            {headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody
          className="table-light"
          style={{
            verticalAlign: "middle",
          }}
        >
          {dataItems.length === 0 ? (
            <tr>
              <td colSpan={headers.length}>
                {message
                  ? message
                  : value
                    ? `Tidak ada item di dalam ${label} ini.`
                    : `Silahkan pilih ${label} No. terlebih dahulu`}
              </td>
            </tr>
          ) : (
            dataItems.map((item, index) => (
              <TransactionDataRow
                key={index}
                index={index}
                columns={columns}
                item={item}
                onCheckbox={onCheckbox}
                actionCell={actionCell}
                numericColumns={numericColumns}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionDataTable;
