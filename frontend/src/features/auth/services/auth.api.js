import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

export const register = async ({ name, email, password }) => {
  const response = await api.post("/api/auth/register", {
    name,
    email,
    password,
  });

  return response.data.data;
};

export const login = async ({ email, password }) => {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });

  return response.data.data;
};

export const logout = async () => {
  const response = await api.post("/api/auth/logout", {});
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/api/auth/profile");
  return response.data.data;
};
