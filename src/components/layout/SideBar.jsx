import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { role_menu } from "../../utils/constants";
import ThemeContext from "../../contexts/ThemeContext";
import logoPIMS from "../../assets/PIMS-transparent.png";
import useToggleMenu from "../../hooks/useToggleMenu";
import {
  FaBell,
  FaCaretDown,
  FaCaretRight,
  FaMoon,
  FaSun,
} from "react-icons/fa";
import AuthContext from "../../contexts/AuthContext";
import { getNotifications } from "../../utils/api";

function SideBar() {
  const navigate = useNavigate();
  const [openMenu, toggleOpenMenu] = useToggleMenu();
  const { user, refreshAccessToken } = React.useContext(AuthContext);
  const { theme, toggleTheme } = React.useContext(ThemeContext);
  const roleMenu = role_menu[user.role];

  const [notifications, setNotifications] = React.useState([]);

  const fetchNotifications = React.useCallback(async () => {
    try {
      const result = await getNotifications(refreshAccessToken);
      if (result.status === "success") {
        setNotifications(result.data.notifications || []);
      }
    } catch (error) {
      console.error("Gagal mengambil data notifikasi: " + error.message);
    }
  }, [refreshAccessToken]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className={`sidebar ${theme}`}>
      {/* Logo Area */}
      <div className="logo">
        <img src={logoPIMS} alt="logo PIMS" />
      </div>
      {/* Menu Mapping */}
      <div className="menu-mapping">
        {roleMenu
          .filter((roles) => !roles.hidden)
          .map((roles, index) => (
            <div key={index}>
              <h4 onClick={() => toggleOpenMenu(index)}>
                <div className="menu-group">
                  <span>{roles.icon}</span>
                  <div>{roles.menu}</div>
                </div>
                <span>
                  {openMenu === index ? <FaCaretDown /> : <FaCaretRight />}
                </span>
              </h4>
              {openMenu === index && (
                <ul>
                  {roles.items
                    .filter((item) => !item.hidden)
                    .map((item, index) => (
                      <li key={index}>
                        <Link to={item.path}>{item.label}</Link>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
      </div>
      {/* Bottom */}
      <div className="bottom-section">
        <div
          className="bottom-item"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/notifications")}
        >
          <div>
            <span style={{ position: "relative" }}>
              <FaBell />
              {notifications.length > 0 && (
                <span
                  className="badge rounded-pill bg-danger"
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-8px",
                    fontSize: "0.65rem",
                  }}
                >
                  {notifications.length}
                </span>
              )}
            </span>
            <h4>Notification</h4>
          </div>
        </div>
        <div className="bottom-item">
          <div>
            <span>{theme === "light" ? <FaMoon /> : <FaSun />}</span>
            <h4>{theme === "light" ? "Dark Mode" : "Light Mode"}</h4>
          </div>
          <div className="form-check form-switch">
            <input
              onChange={toggleTheme}
              className="form-check-input"
              type="checkbox"
              checked={theme === "dark"}
              id="checkNativeSwitch"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SideBar;
