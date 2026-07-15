// import React from "react";
import { FaEye, FaPenAlt, FaTimes, FaTrash } from "react-icons/fa";

function ActionButton({
  onView,
  onEdit,
  onDelete,
  onCancel,
  showView = false,
  showDelete = false,
  showEdit = false,
  showCancel = false,
}) {
  return (
    <div className="d-flex gap-2">
      {showView && (
        <button
          onClick={onView}
          type="button"
          className="btn btn-outline-primary"
          title="View Detail"
          aria-label="View Detail"
        >
          <FaEye />
        </button>
      )}
      {showEdit && (
        <button
          onClick={onEdit}
          type="button"
          className="btn btn-outline-warning"
          title="Edit Data"
          aria-label="Edit Data"
        >
          <FaPenAlt />
        </button>
      )}
      {showDelete && (
        <button
          onClick={onDelete}
          type="button"
          className="btn btn-outline-danger"
          title="Delete Data"
          aria-label="Delete Data"
        >
          <FaTrash />
        </button>
      )}
      {showCancel && (
        <button
          onClick={onCancel}
          type="button"
          className="btn btn-outline-secondary"
          title="Cancel Data"
          aria-label="Cancel Data"
        >
          <FaTimes />
        </button>
      )}
    </div>
  );
}
export default ActionButton;
