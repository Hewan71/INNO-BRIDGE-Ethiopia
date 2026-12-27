import { useEffect, useMemo, useState } from "react";

const API = "http://127.0.0.1:8000/api/startups/admin/conversations/";

function AdminConversationMonitoring() {
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Token ${token}` };

  async function loadConversations() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API, { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Could not load conversations.",
        );
      }

      const records = Array.isArray(data) ? data : data.results || [];
      setConversations(records);

      if (selectedId && !records.some((item) => item.id === selectedId)) {
        setSelectedId(null);
        setSelectedConversation(null);
      }
    } catch (err) {
      setError(err.message || "Could not load conversations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelectedConversation(null);
      return;
    }

    let cancelled = false;

    async function loadDetail() {
      try {
        setDetailLoading(true);
        setDetailError("");
        setSelectedConversation(null);

        const response = await fetch(`${API}${selectedId}/`, { headers });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.detail || "Could not load messages.",
          );
        }

        if (!cancelled) setSelectedConversation(data);
      } catch (err) {
        if (!cancelled) {
          setDetailError(err.message || "Could not load this conversation.");
        }
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return conversations;

    return conversations.filter((item) =>
      [
        item.investor_name,
        item.investor_username,
        item.startup_name,
        item.idea_title,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    );
  }, [conversations, search]);

  function formatDate(value) {
    if (!value) return "No messages yet";
    return new Date(value).toLocaleString();
  }

  return (
    <section className="admin-conversation-monitor">
      <div className="admin-conversation-heading">
        <div>
          <span className="admin-conversation-eyebrow">CONNECTIONS</span>
          <h2>Conversation Monitoring</h2>
          <p>Review messages exchanged through approved connections.</p>
        </div>

        <button
          type="button"
          onClick={loadConversations}
          disabled={loading}
          className="admin-secondary-button"
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      <div className="admin-conversation-summary">
        <div>
          <strong>{conversations.length}</strong>
          <span>Accepted connections</span>
        </div>
        <span className="admin-monitoring-status">Read-only access</span>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <div className="admin-conversation-layout">
        <aside className="admin-conversation-list">
          <div className="admin-conversation-list-heading">
            <div>
              <h3>Accepted Connections</h3>
              <span>{filteredConversations.length} connections</span>
            </div>
          </div>

          <input
            className="admin-conversation-search"
            type="search"
            placeholder="Search investor or startup..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {loading ? (
            <p className="admin-conversation-empty">Loading connections...</p>
          ) : filteredConversations.length === 0 ? (
            <p className="admin-conversation-empty">
              {conversations.length === 0
                ? "No accepted connections are available yet."
                : "No matching connections found."}
            </p>
          ) : (
            <div className="admin-conversation-cards">
              {filteredConversations.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`admin-conversation-card ${
                    selectedId === item.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <div className="admin-conversation-card-top">
                    <h4>{item.idea_title || "Untitled idea"}</h4>
                    <span>{item.message_count ?? 0}</span>
                  </div>

                  <p>
                    <strong>Startup:</strong>{" "}
                    {item.startup_name || "Not provided"}
                  </p>
                  <p>
                    <strong>Investor:</strong>{" "}
                    {item.investor_name || item.investor_username || "Investor"}
                  </p>

                  <p className="admin-conversation-preview">
                    {item.latest_message || "No messages yet"}
                  </p>

                  <span className="admin-conversation-card-date">
                    {formatDate(item.latest_message_at)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <div className="admin-conversation-detail">
          {!selectedId ? (
            <div className="admin-conversation-placeholder">
              <div className="admin-conversation-placeholder-icon">↔</div>
              <h3>Select a connection</h3>
              <p>
                Choose an accepted connection from the list to review its
                conversation history.
              </p>
            </div>
          ) : detailLoading ? (
            <p className="admin-conversation-empty">Loading messages...</p>
          ) : detailError ? (
            <p className="admin-error">{detailError}</p>
          ) : selectedConversation ? (
            <>
              <div className="admin-conversation-detail-heading">
                <div>
                  <span className="admin-conversation-eyebrow">
                    APPROVED CONNECTION
                  </span>
                  <h3>{selectedConversation.idea_title}</h3>
                  <p>
                    {selectedConversation.startup_name} ·{" "}
                    {selectedConversation.investor_name}
                  </p>
                </div>
                <span className="admin-accepted-badge">Approved</span>
              </div>

              <div className="admin-conversation-participants">
                <div>
                  <span>STARTUP</span>
                  <strong>
                    {selectedConversation.startup_name || "Not provided"}
                  </strong>
                </div>
                <div>
                  <span>INVESTOR</span>
                  <strong>
                    {selectedConversation.investor_name || "Investor"}
                  </strong>
                </div>
                <div>
                  <span>EMAIL</span>
                  <strong>
                    {selectedConversation.investor_email || "Not provided"}
                  </strong>
                </div>
              </div>

              <div className="admin-conversation-messages">
                {selectedConversation.messages?.length ? (
                  selectedConversation.messages.map((item) => (
                    <article key={item.id} className="admin-monitored-message">
                      <div className="admin-monitored-message-heading">
                        <strong>
                          {item.sender_name || item.sender_username}
                        </strong>
                        <small>{formatDate(item.created_at)}</small>
                      </div>
                      <p>{item.message}</p>
                    </article>
                  ))
                ) : (
                  <div className="admin-conversation-no-messages">
                    <h4>No messages yet</h4>
                    <p>This connection has not exchanged any messages.</p>
                  </div>
                )}
              </div>

              <div className="admin-read-only-note">
                <strong>Read-only monitoring</strong>
                <span>
                  Administrators can review messages but cannot send messages as
                  either participant.
                </span>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default AdminConversationMonitoring;
