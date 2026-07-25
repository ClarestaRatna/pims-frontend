import { useNavigate } from "react-router-dom";

function FormFooter({
  onSave,
  onSaveAndNew,
  onCancel,
  showStatus = false,
  status,
  onStatus,
  mode,
}) {
  const navigate = useNavigate();
  return (
    <div className="d-flex gap-3 mt-4 justify-content-end">
      {mode !== "view" && (
        <>
          <button
            type="button"
            onClick={onSave}
            className="btn btn-primary text-white fw-bold py-2 px-4"
          >
            Save
          </button>
          <button
            type="button"
            onClick={onSaveAndNew}
            className="btn btn-outline-primary fw-bold py-2 px-4"
          >
            Save and Add New
          </button>
          <button
            onClick={onCancel ? onCancel : () => navigate(-1)}
            type="button"
            className="btn btn-danger fw-bold py-2 px-4"
          >
            Cancel
          </button>

          {showStatus && (
            <button
              onClick={onStatus}
              type="button"
              className={`btn fw-bold py-2 px-4 ${status === "Active" ? "btn-secondary" : "btn-success"}`}
              title={status === "Active" ? "Deactivate Data" : "Activate Data"}
            >
              {status === "Active" ? "Inactivate Data" : "Activate Data"}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default FormFooter;
