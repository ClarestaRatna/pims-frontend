import React from "react";
import useToggleMenu from "../../hooks/useToggleMenu";
import { FaUser, FaCaretDown, FaCaretRight } from "react-icons/fa";
import ThemeContext from "../../contexts/ThemeContext";
import LogoutButton from "../ui/LogoutButton";
import AuthContext from "../../contexts/AuthContext";

function HeaderBar() {
  const [openMenu, toggleOpenMenu] = useToggleMenu();
  const { theme } = React.useContext(ThemeContext);
  const { user } = React.useContext(AuthContext);
  return (
    <header className={`dashboard-header ${theme}`}>
      <div className="user-profile">
        <div className="user-profile-icon">
          <FaUser />
        </div>
        <span className="user-profile-role">
          <p>Admin {user.role}</p>
        </span>
      </div>
      <div className="header-action">
        <span
          className="header-action-trigger"
          onClick={() => toggleOpenMenu("header")}
        >
          {openMenu === "header" ? <FaCaretDown /> : <FaCaretRight />}
        </span>
        {openMenu === "header" && (
          <div className="header-floating">
            <LogoutButton />
          </div>
        )}
      </div>
    </header>
  );
}

export default HeaderBar;
