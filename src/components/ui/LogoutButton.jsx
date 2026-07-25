import React from "react";
import AuthContext from "../../contexts/AuthContext";
import { FaSignOutAlt } from "react-icons/fa";

function LogoutButton() {
  const { logout } = React.useContext(AuthContext);
  return (
    <div className="logout">
      <button className="btn-logout" onClick={logout}>
        <span>
          <FaSignOutAlt />
        </span>
        Logout
      </button>
    </div>
  );
}

export default LogoutButton;
