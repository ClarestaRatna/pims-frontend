// membatasi akses ke halaman tertentu setidaknya user terautentikasi (komponen ini menjaga orang luar tidak bisa akses ke dashboard)
// user buka /login -> cek: apakah sudah login? -> jika belum, maka tampil LoginPage, jika sudah, lempar ke / -> di / perlu lewati ProtectedRoute (cek login).
// jika user buka /master/product -> lewati ProtectedRoute -> masuk ke DashboardLayout -> tampilkan konten master barang
import React from "react";
import { Navigate, Outlet, useLocation, matchPath } from "react-router-dom";
import AuthContext from "../contexts/AuthContext";
import { role_menu } from "../utils/constants";
import { getAccessToken } from "../utils/api";

function ProtectedRoute() {
  const { user } = React.useContext(AuthContext);
  const accessToken = getAccessToken();
  const location = useLocation();
  // user diarahkan ke halaman login saat mencoba akses url transaksi
  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  if (!user) {
    return <div>Loading...</div>;
  }
  // cek role yang diizinkan
  // ini agar user yang nakal tidak bisa masuk ke halaman yang bukan aksesnya walaupun ia sudah login secara teknis
  const allowedRoles = role_menu[user.role].flatMap((roles) =>
    roles.items.map((item) => item.path),
  );
  allowedRoles.push("/"); // tambah url /

  const isAllowed = allowedRoles.some((path) => {
    // Handle :id parameter - hapus :id agar cocok dengan dynamic path
    return matchPath({ path: path, end: true }, location.pathname);
  });
  if (!isAllowed) {
    // Jika mencoba akses yang bukan miliknya, kembalikan ke dashboard utama
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
export default ProtectedRoute;
