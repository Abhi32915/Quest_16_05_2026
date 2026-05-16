import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem("token"); // or however you store auth
  return token ? children : <Navigate to="/login" replace />;
}