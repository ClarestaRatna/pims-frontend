// import React from "react";
import logoPIMS from "../assets/PIMS-transparent.png";
function DashboardPage() {
  return (
    <div className={`dashboard-page`}>
      <div
        className="dashboard-logo"
        style={{ backgroundImage: `url(${logoPIMS})` }}
      ></div>
    </div>
  );
}
export default DashboardPage;
