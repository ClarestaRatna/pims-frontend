import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import SideBar from "./SideBar";
import HeaderBar from "./HeaderBar";
import ThemeContext from "../../contexts/ThemeContext";

function DashboardLayout() {
  const location = useLocation();
  const sidebarHide =
    location.pathname.includes("/add") ||
    location.pathname.includes("/edit") ||
    location.pathname.includes("/view");
  const { theme } = React.useContext(ThemeContext);
  return (
    <div className={`dashboard ${theme}`}>
      {!sidebarHide && <SideBar />}
      <div className="dashboard-section">
        <div className="no-print">
          <HeaderBar />
        </div>
        <main className="d-flex flex-column flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
