import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Role hierarchy (same as backend)
const ROLE_HIERARCHY = {
  admin: 3,
  user: 2,
  guest: 1,
};

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Check role hierarchy - user's role level must be >= required role level
  if (requiredRole) {
    const userLevel = ROLE_HIERARCHY[user.role] || 0;
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0;
    
    if (userLevel < requiredLevel) {
      return <Navigate to="/unauthorized" />;
    }
  }

  return children;
};
