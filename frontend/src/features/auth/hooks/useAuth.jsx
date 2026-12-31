import { useContext } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../auth.context.js";
import { login, logout, register } from "../services/auth.api.js";

const useAuth = () => {
  const context = useContext(AuthContext);

  const { user, setUser, loading, setLoading } = context;
  const navigate = useNavigate();

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const currentUser = await login({ email, password });
      setUser(currentUser);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async ({ name, email, password }) => {
    setLoading(true);
    try {
      const currentUser = await register({ name, email, password });
      setUser(currentUser);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, handleLogin, handleRegister, handleLogout };
};

export default useAuth;
