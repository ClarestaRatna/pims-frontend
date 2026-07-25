import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPen } from "react-icons/fa";
import ThemeContext from "../../contexts/ThemeContext";

function FormHeader({ title, onEdit }) {
  const navigate = useNavigate();
  const { theme } = React.useContext(ThemeContext);
  return (
    <div className="d-flex align-items-center justify-content-between pb-3 mb-4 border-bottom">
      <div className={`d-flex align-items-center form-header ${theme}`}>
        <button
          className="btn align-items-center text-dark me-3 p-0"
          onClick={() => navigate(-1)}
        >
          <FaArrowLeft size={20} />
        </button>
        <h4 className="fw-semibold text-dark mb-0">{title}</h4>
      </div>
      {onEdit && (
        <button
          onClick={onEdit}
          type="button"
          className="btn btn-outline-warning"
          title="Edit Data"
          aria-label="Edit Data"
        >
          <FaPen size={20} />
        </button>
      )}
    </div>
  );
}

export default FormHeader;
