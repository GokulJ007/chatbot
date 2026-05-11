import { useAuth } from "../context/AuthContext";
import "../pages/AdminPage.css";

export const AdminPage = () => {
  const { user } = useAuth();

  return (
    <div className="admin-container">
      <div className="admin-panel">
        <h1>Admin Panel</h1>
        <p className="admin-info">
          Accessed by: <strong>{user?.username}</strong>
        </p>

        <div className="admin-section">
          <h2>User Management</h2>
          <div className="users-list">
            <div className="user-item">
              <span className="username">gokul</span>
              <span className="role admin-role">Admin</span>
            </div>
            <div className="user-item">
              <span className="username">john</span>
              <span className="role user-role">User</span>
            </div>
          </div>
        </div>

        <div className="admin-section">
          <h2>Admin Features</h2>
          <ul className="feature-list">
            <li>View all users</li>
            <li>Manage user roles</li>
            <li>System monitoring (placeholder)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
