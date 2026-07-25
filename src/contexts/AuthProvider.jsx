import React from "react";
import AuthContext from "./AuthContext";
import { login as loginAPI, BASE_URL, putAccessToken } from "../utils/api";

function AuthProvider({ children }) {
  const [user, setUser] = React.useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [accessToken, setAccessToken] = React.useState(
    () => localStorage.getItem("accessToken") ?? null,
  );

  function updateAccessToken(newToken) {
    setAccessToken(newToken);
    putAccessToken(newToken);
  }

  async function refreshAccessToken() {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      logout();
      return null;
    }
    try {
      const response = await fetch(`${BASE_URL}/authentications`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });
      const responseJson = await response.json();
      if (responseJson.status === "success") {
        const newAccessToken = responseJson.data.access_token;
        updateAccessToken(newAccessToken);
        return newAccessToken;
      }
    } catch (error) {
      console.error("Refresh token gagal:", error);
    }
    // baik gagal maupun berhasil, berakhir logout paksa
    logout();
  }

  async function login(username, password) {
    const { error, data } = await loginAPI({ username, password });
    if (!error) {
      // mapping role_id dari backend ke label role di frontend (disinkronkan manual).
      const roleMap = {
        1: "admin",
        2: "purchasing",
        3: "inventory",
        4: "toko",
      };
      const userData = {
        username: username,
        role: roleMap[data.role_id], // ubah 1 jadi purchasing
      };
      setUser(userData);
      updateAccessToken(data.access_token);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("refreshToken", data.refresh_token);
      return true; // berhasil login
    }
    return false; // gagal login
  }
  function logout() {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
  return (
    <AuthContext.Provider
      value={{ user, login, logout, accessToken, refreshAccessToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export default AuthProvider;
