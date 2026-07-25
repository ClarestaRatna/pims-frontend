import { FaPlus } from "react-icons/fa";

function ReferenceBar({ label, className = "", toggleModalId }) {
  return (
    <div
      className={`mb-3 d-flex align-items-center bg-transparent gap-3 ${className}`}
    >
      <span className="text-secondary-emphasis fw-medium">
        Reference to {label}
      </span>
      <button
        type="button"
        className="btn btn-primary d-flex align-items-center justify-content-center p-0 rounded-circle"
        style={{ width: "2rem", height: "2rem" }}
        title={`Tambah referensi ${label}`}
        data-bs-toggle="modal"
        data-bs-target={`#${toggleModalId}`}
      >
        <FaPlus />
      </button>
    </div>
  );
}

export default ReferenceBar;
