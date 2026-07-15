// menyimpan data user yang sedang login (role, username, token)
// AuthContext sgb wadah berbagi data user, logout, dan login tanpa harus props
import React from "react";
const AuthContext = React.createContext();
export default AuthContext;
