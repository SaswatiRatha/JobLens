import { Link } from "react-router";
import useAuth from "../hooks/useAuth";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import AuthIntro from "../components/AuthIntro";
import { useState } from "react";
import ShowPassword from "../components/ShowPassword";
import { getApiErrorMessage } from "../../../utils/getApiErrorMessage";

const Register = () => {
  const { loading, handleRegister } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await handleRegister({ name, email, password });
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "We couldn't create your account. Please try again.",
        ),
      );
    }
  };

  return (
    <main>
      <Navbar />
      <div className="auth-content">
        <AuthIntro />
        <div className="form-container">
          <h1>Register</h1>
          <form onSubmit={handleSubmit}>
            {error && (
              <p className="form-message error-message" role="alert">
                {error}
              </p>
            )}
            <div className="input-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Enter your fullname"
              />
            </div>

            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="Enter your email"
              />
            </div>

            <div className="input-group password-field">
              <label htmlFor="password">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter your password"
              />
              <ShowPassword
                password={password}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
              />
            </div>

            <p>
              Already have an account? <Link to={"/login"}>Login here</Link>
            </p>

            <button
              className="button primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </main>
  );
};

export default Register;
