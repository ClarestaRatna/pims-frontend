import React from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../contexts/AuthContext";
import { getNotifications } from "../../utils/api";

function NotificationList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [loading, setLoading] = React.useState(true);
  const [notifications, setNotifications] = React.useState([]);

  React.useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const result = await getNotifications(refreshAccessToken);
        if (result.status === "success") {
          setNotifications(result.data.notifications || []);
        }
      } catch (error) {
        console.error("Gagal mengambil data notifikasi: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [refreshAccessToken]);
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-4">
      <div className="fw-bold mb-4">Notification</div>
      {notifications.length === 0 ? (
        <p>Tidak ada notifikasi</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1rem",
          }}
        >
          {notifications.map((notification, index) => {
            return (
              <div
                key={index}
                onClick={() => navigate(notification.link)}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "1rem 1.25rem",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    marginBottom: "0.625rem",
                    borderRadius: "999px",
                    padding: "3px 10px",
                    fontSize: "0.75rem",
                    background: "#eef4ff",
                    color: "#2c88d9",
                  }}
                >
                  {notification.type}
                </span>
                <div style={{ fontSize: "0.875rem" }}>
                  {notification.message}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default NotificationList;
