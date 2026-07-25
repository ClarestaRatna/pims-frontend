// Membatasi akses ke halaman tertentu setidaknya user terautentikasi (komponen ini menjaga orang luar tidak bisa akses ke dashboard)
// Guard route: memastikan hanya user yang sudah login & punya akses ke path tsb yang bisa masuk. Alur lengkap: /login -> ProtectedRoute -> DashboardLayout.
import React from "react";
import { Navigate, Outlet, useLocation, matchPath } from "react-router-dom";
import AuthContext from "../contexts/AuthContext";
import { role_menu } from "../utils/constants";
import { getAccessToken } from "../utils/api";

function ProtectedRoute() {
  const { user } = React.useContext(AuthContext);
  const accessToken = getAccessToken();
  const location = useLocation();
  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  if (!user) {
    return <div>Loading...</div>;
  }
  // cegah user yang sudah login tapi tidak punya akses ke path tertentu (navigasi manual/URL langsung)
  const allowedRoles = role_menu[user.role].flatMap((roles) =>
    roles.items.map((item) => item.path),
  );
  allowedRoles.push("/");

  const isAllowed = allowedRoles.some((path) => {
    // pakai matchPath supaya path dinamis seperti "/products/:id" tetap dikenali
    return matchPath({ path: path, end: true }, location.pathname);
  });
  if (!isAllowed) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;
