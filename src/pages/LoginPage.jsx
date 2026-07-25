import React from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import logoPIMS from "../assets/PIMS.png";
import AuthContext from "../contexts/AuthContext";

function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  const { login } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const usernameChangeHandler = (event) => setUsername(event.target.value);
  const passwordChangeHandler = (event) => setPassword(event.target.value);
  
  const submitHandler = async (event) => {
    event.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate("/"); // login berhasil
    } else {
      alert("Login gagal");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <img className="login-logo" src={logoPIMS} alt="PIMS logo" />
          <h3>Masuk ke Akun</h3>
        </div>
        <form onSubmit={submitHandler}>
          <div className="mb-4">
            <label htmlFor="inputUsername">Username</label>
            <input
              type="text"
              className="form-control"
              id="inputUsername"
              placeholder="Masukkan username"
              value={username}
              onChange={usernameChangeHandler}
            />
          </div>
          <div className="mb-4">
            <label htmlFor="inputPassword">Password</label>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                id="inputPassword"
                placeholder="Masukkan password"
                value={password}
                onChange={passwordChangeHandler}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-login btn btn-primary w-100">
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
