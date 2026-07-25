import { FaCaretDown, FaCaretRight } from "react-icons/fa";
import useToggleMenu from "../../hooks/useToggleMenu";

function FormTransactionContainer({ mode, title, children }) {
  const [openMenu, toggleOpenMenu] = useToggleMenu();
  return (
    <div className="card border-0 mb-4 bg-body-tertiary shadow-sm">
      {mode === "add" && (
        <div
          onClick={() => toggleOpenMenu("show")}
          className="card-header d-flex align-items-center bg-dark-subtle bg-opacity-25 border-0"
          style={{ cursor: "pointer" }}
        >
          <span className="me-2 text-secondary fw-bold d-flex">
            {openMenu === "show" ? <FaCaretRight /> : <FaCaretDown />}
          </span>
          <h6 className="mb-0 fw-semibold text-secondary">{title}</h6>
        </div>
      )}
      {openMenu !== "show" && (
        <div className="card-body">
          <div>{children}</div>
        </div>
      )}
    </div>
  );
}

export default FormTransactionContainer;
