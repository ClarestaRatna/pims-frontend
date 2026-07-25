// Context untuk berbagi data user yang sedang login (role, username, token) ke seluruh komponen, tanpa props drilling. Diisi lewat AuthProvider.
import React from "react";
const AuthContext = React.createContext();
export default AuthContext;
