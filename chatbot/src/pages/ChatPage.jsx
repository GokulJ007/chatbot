import { useAuth } from "../context/AuthContext";
import "../pages/ChatPage.css";

export const ChatPage = () => {
  const { user } = useAuth();

  return (
    <div className="chat-container">
      <div className="chat-content">
        <div className="welcome-section">
          <h1>Welcome to Chat</h1>
          <p className="user-info">
            Logged in as: <strong>{user?.username}</strong> ({user?.role})
          </p>
        </div>

        <div className="chat-placeholder">
          <div className="chat-message">
            <p>Chat interface will be implemented here.</p>
            <p>You're accessing this as a {user?.role} user.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
