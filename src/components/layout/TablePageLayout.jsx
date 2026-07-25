import { FaPlusSquare } from "react-icons/fa";

function TablePageLayout({ title, filterBar, table, onAdd }) {
  return (
    <div className="table-section">
      <h3>{title}</h3>
      <div className="table-filter">
        {filterBar}
        {onAdd && (
          <span className="btn-add" onClick={onAdd}>
            <FaPlusSquare />
          </span>
        )}
      </div>
      <div className="table-responsive">{table}</div>
    </div>
  );
}

export default TablePageLayout;
