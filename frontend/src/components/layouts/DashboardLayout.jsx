import { useEffect, useState } from "react";

const NOTIFICATION_API = "http://127.0.0.1:8000/api/startups/notifications/";

function DashboardLayout({ children, title }) {
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState("");
  const [requesting, setRequesting] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  async function loadNotifications() {
    if (!token) return;

    try {
      const response = await fetch(NOTIFICATION_API, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Could not load notifications.",
        );
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
      setNotificationError("");
    } catch (error) {
      setNotificationError(error.message);
    }
  }

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  async function handleNotificationClick(notification) {
    try {
      if (!notification.is_read) {
        const response = await fetch(
          `${NOTIFICATION_API}${notification.id}/read/`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Token ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.detail || "Could not mark notification as read.",
          );
        }

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id ? { ...item, is_read: true } : item,
          ),
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      // Open the matching conversation for accepted connections and messages.
      if (
        notification.interest_id &&
        ["connection_accepted", "new_message"].includes(
          notification.notification_type,
        )
      ) {
        window.dispatchEvent(
          new CustomEvent("open-investor-conversation", {
            detail: {
              interestId: notification.interest_id,
            },
          }),
        );

        setShowNotifications(false);
      }
    } catch (error) {
      setNotificationError(error.message);
    }
  }

  async function handleDeletionRequest() {
    const confirmed = window.confirm(
      "Are you sure you want to request account deletion? Your account will remain active until the Admin reviews your request.",
    );

    if (!confirmed) return;

    try {
      setRequesting(true);
      setRequestMessage("");
      setRequestError("");

      const response = await fetch(
        "http://127.0.0.1:8000/api/account-deletion-request/",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Could not submit request.",
        );
      }

      setRequestMessage(data.message);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setRequesting(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");

    window.location.replace("/login");
  }

  function goToHome() {
    window.location.href = "/";
  }

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div>
          <h2>INNO BRIDGE Ethiopia</h2>
          <p>{title}</p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications((previous) => !previous);
                loadNotifications();
              }}
              aria-label={`Notifications, ${unreadCount} unread`}
              style={{ position: "relative" }}
            >
              🔔 Notifications
              {unreadCount > 0 && (
                <span
                  style={{
                    marginLeft: "6px",
                    background: "#dc2626",
                    color: "white",
                    borderRadius: "50%",
                    padding: "2px 7px",
                    fontSize: "12px",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 8px)",
                  width: "min(360px, 85vw)",
                  maxHeight: "420px",
                  overflowY: "auto",
                  background: "white",
                  color: "#1f2937",
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "14px",
                  zIndex: 1000,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <strong>Notifications</strong>
                  <button
                    type="button"
                    onClick={loadNotifications}
                    style={{ padding: "5px 8px" }}
                  >
                    Refresh
                  </button>
                </div>

                {notificationError && (
                  <p role="alert" style={{ color: "red" }}>
                    {notificationError}
                  </p>
                )}

                {notifications.length === 0 ? (
                  <p style={{ padding: "12px 0" }}>
                    You don't have any notifications yet.
                  </p>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        whiteSpace: "normal",
                        padding: "12px",
                        marginTop: "8px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        background: notification.is_read
                          ? "#ffffff"
                          : "#ecfdf5",
                        color: "#1f2937",
                        cursor: "pointer",
                      }}
                    >
                      <strong>{notification.title}</strong>
                      <p style={{ margin: "6px 0" }}>{notification.message}</p>
                      <small>
                        {new Date(notification.created_at).toLocaleString()}
                        {!notification.is_read && " • Unread"}
                      </small>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <button type="button" onClick={goToHome}>
            Home
          </button>

          {role !== "admin" && (
            <button
              type="button"
              onClick={handleDeletionRequest}
              disabled={requesting}
            >
              {requesting ? "Submitting..." : "Request Account Deletion"}
            </button>
          )}

          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      {requestMessage && (
        <p role="status" style={{ padding: "10px 20px", color: "green" }}>
          {requestMessage}
        </p>
      )}

      {requestError && (
        <p role="alert" style={{ padding: "10px 20px", color: "red" }}>
          {requestError}
        </p>
      )}

      <main className="dashboard-content">{children}</main>
    </div>
  );
}

export default DashboardLayout;
