import "../pages/UnauthorizedPage.css";

export const UnauthorizedPage = () => {
  return (
    <div className="unauthorized-container">
      <div className="unauthorized-box">
        <h1>Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <p className="error-code">403 Unauthorized</p>
        <a href="/chat" className="back-link">Go back to Chat</a>
      </div>
    </div>
  );
};
