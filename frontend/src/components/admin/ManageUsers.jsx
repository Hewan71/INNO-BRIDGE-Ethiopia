import { useCallback, useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [workingId, setWorkingId] = useState(null);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Token ${token}`,
    "Content-Type": "application/json",
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [usersResponse, requestsResponse] = await Promise.all([
        fetch(`${API}admin/users/`, { headers }),
        fetch(`${API}admin/deletion-requests/`, { headers }),
      ]);

      const usersData = await usersResponse.json();
      const requestsData = await requestsResponse.json();

      if (!usersResponse.ok) {
        throw new Error(
          usersData.detail || usersData.error || "Could not load users.",
        );
      }

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData.detail ||
            requestsData.error ||
            "Could not load deletion requests.",
        );
      }

      setUsers(Array.isArray(usersData) ? usersData : usersData.results || []);

      setRequests(
        Array.isArray(requestsData) ? requestsData : requestsData.results || [],
      );
    } catch (err) {
      setError(err.message || "Could not load account information.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function changeStatus(user) {
    const action = user.is_active ? "deactivate" : "reactivate";

    if (
      !window.confirm(`Are you sure you want to ${action} ${user.username}?`)
    ) {
      return;
    }

    try {
      setWorkingId(user.id);
      setError("");
      setMessage("");

      const response = await fetch(`${API}admin/users/${user.id}/status/`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          is_active: !user.is_active,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update this account.");
      }

      setMessage(data.message || "Account status updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId(null);
    }
  }

  async function deleteUser(user) {
    if (
      !window.confirm(
        `Permanently delete ${user.username}? This can also delete their related platform records. This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setWorkingId(user.id);
      setError("");
      setMessage("");

      const response = await fetch(`${API}admin/users/${user.id}/delete/`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not delete this account.");
      }

      setMessage(data.message || "Account deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId(null);
    }
  }

  async function reviewRequest(requestId, decision) {
    const action = decision === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    try {
      setWorkingId(requestId);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API}admin/deletion-requests/${requestId}/review/`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status: decision }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not review this request.");
      }

      setMessage(data.message || "Deletion request reviewed successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId(null);
    }
  }

  const activeUsers = users.filter((user) => user.is_active).length;
  const inactiveUsers = users.filter((user) => !user.is_active).length;
  const pendingRequests = requests.filter(
    (item) => item.status === "pending",
  ).length;

  return (
    <section className="manage-users">
      {/* Header */}
      <div className="manage-users-header">
        <div>
          <span className="manage-users-eyebrow">USER ADMINISTRATION</span>
          <h2>Registered Users</h2>
          <p>
            Manage platform accounts, monitor account status, and review
            deletion requests.
          </p>
        </div>

        <button
          type="button"
          className="manage-users-refresh"
          onClick={loadData}
          disabled={loading}
        >
          <span>↻</span>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="manage-users-alert manage-users-alert-error"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="manage-users-alert manage-users-alert-success"
        >
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="manage-users-stats">
        <article className="manage-users-stat">
          <span>Total Users</span>
          <strong>{loading ? "..." : users.length}</strong>
        </article>

        <article className="manage-users-stat">
          <span>Active Accounts</span>
          <strong>{loading ? "..." : activeUsers}</strong>
        </article>

        <article className="manage-users-stat">
          <span>Deactivated Accounts</span>
          <strong>{loading ? "..." : inactiveUsers}</strong>
        </article>

        <article className="manage-users-stat">
          <span>Pending Deletion Requests</span>
          <strong>{loading ? "..." : pendingRequests}</strong>
        </article>
      </div>

      {/* Users table */}
      <div className="manage-users-section">
        <div className="manage-users-section-heading">
          <div>
            <h3>All Platform Users</h3>
            <p>View and manage registered INNO BRIDGE accounts.</p>
          </div>

          <span className="manage-users-count">
            {loading ? "..." : `${users.length} users`}
          </span>
        </div>

        {loading ? (
          <div className="manage-users-empty">Loading registered users...</div>
        ) : users.length === 0 ? (
          <div className="manage-users-empty">
            <strong>No registered users found.</strong>
            <p>Registered accounts will appear here.</p>
          </div>
        ) : (
          <div className="manage-users-table-wrap">
            <table className="manage-users-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong className="manage-user-name">
                        {user.username}
                      </strong>
                    </td>

                    <td>
                      {`${user.first_name || ""} ${
                        user.last_name || ""
                      }`.trim() || "Not provided"}
                    </td>

                    <td>{user.email || "Not provided"}</td>

                    <td>
                      <span
                        className={`manage-user-role manage-user-role-${(
                          user.role || "unknown"
                        ).toLowerCase()}`}
                      >
                        {user.role || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`manage-user-status ${
                          user.is_active
                            ? "manage-user-status-active"
                            : "manage-user-status-inactive"
                        }`}
                      >
                        <span className="manage-user-status-dot" />
                        {user.is_active ? "Active" : "Deactivated"}
                      </span>
                    </td>

                    <td>
                      {user.role === "admin" ? (
                        <span className="manage-user-protected">
                          Protected account
                        </span>
                      ) : (
                        <div className="manage-user-actions">
                          <button
                            type="button"
                            className={`manage-user-button ${
                              user.is_active
                                ? "manage-user-button-neutral"
                                : "manage-user-button-success"
                            }`}
                            disabled={workingId === user.id}
                            onClick={() => changeStatus(user)}
                          >
                            {workingId === user.id
                              ? "Working..."
                              : user.is_active
                                ? "Deactivate"
                                : "Reactivate"}
                          </button>

                          <button
                            type="button"
                            className="manage-user-button manage-user-button-danger"
                            disabled={workingId === user.id}
                            onClick={() => deleteUser(user)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Account deletion requests */}
      <div className="manage-users-section manage-deletion-section">
        <div className="manage-users-section-heading">
          <div>
            <h3>Account Deletion Requests</h3>
            <p>
              Review requests from users who no longer want to use INNO BRIDGE.
            </p>
          </div>

          <span className="manage-users-count">
            {loading ? "..." : `${requests.length} requests`}
          </span>
        </div>

        {loading ? (
          <div className="manage-users-empty">Loading deletion requests...</div>
        ) : requests.length === 0 ? (
          <div className="manage-users-empty">
            <strong>No account deletion requests.</strong>
            <p>New requests will appear here for administrator review.</p>
          </div>
        ) : (
          <div className="deletion-request-list">
            {requests.map((item) => (
              <article className="deletion-request-card" key={item.id}>
                <div className="deletion-request-information">
                  <div className="deletion-request-heading">
                    <h4>{item.username}</h4>

                    <span
                      className={`deletion-request-status deletion-request-status-${(
                        item.status || "unknown"
                      ).toLowerCase()}`}
                    >
                      {item.status || "Unknown"}
                    </span>
                  </div>

                  <div className="deletion-request-details">
                    <p>
                      <strong>Email:</strong> {item.email || "Not provided"}
                    </p>

                    <p>
                      <strong>Role:</strong> {item.role || "Unknown"}
                    </p>

                    <p>
                      <strong>Requested:</strong>{" "}
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "Not provided"}
                    </p>
                  </div>
                </div>

                {item.status === "pending" && (
                  <div className="deletion-request-actions">
                    <button
                      type="button"
                      className="manage-user-button manage-user-button-danger"
                      disabled={workingId === item.id}
                      onClick={() => reviewRequest(item.id, "approved")}
                    >
                      {workingId === item.id
                        ? "Working..."
                        : "Approve Deletion"}
                    </button>

                    <button
                      type="button"
                      className="manage-user-button manage-user-button-neutral"
                      disabled={workingId === item.id}
                      onClick={() => reviewRequest(item.id, "rejected")}
                    >
                      Reject Request
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ManageUsers;
