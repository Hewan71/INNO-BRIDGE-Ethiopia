import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/startups/";

function InvestorStartupConnections({ role }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedInterest, setSelectedInterest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");

  const token = localStorage.getItem("token");

  // Load connection requests for the current role
  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const endpoint =
        role === "startup"
          ? `${API}my-investor-requests/`
          : `${API}my-interests/`;

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Could not load connections.",
        );
      }

      const records = Array.isArray(data) ? data : data.results || [];

      setRequests(records);
      return records;
    } catch (err) {
      setError(err.message || "Could not load connections.");
      return [];
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();

    async function handleOpenConversation(event) {
      const interestId = event.detail?.interestId;

      if (!interestId) return;

      const records = await loadRequests();

      const matchingInterest = records.find(
        (item) => String(item.id) === String(interestId),
      );

      if (matchingInterest && matchingInterest.status === "accepted") {
        openConversation(matchingInterest);
      }
    }

    window.addEventListener(
      "open-investor-conversation",
      handleOpenConversation,
    );

    return () => {
      window.removeEventListener(
        "open-investor-conversation",
        handleOpenConversation,
      );
    };
  }, [role]);

  // Load messages for an accepted connection
  async function openConversation(interest) {
    setSelectedInterest(interest);
    setMessages([]);
    setChatError("");
    setMessageText("");

    await loadMessages(interest.id);
  }

  async function loadMessages(interestId) {
    try {
      setMessagesLoading(true);
      setChatError("");

      const response = await fetch(`${API}interests/${interestId}/messages/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load messages.");
      }

      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      setChatError(err.message || "Could not load messages.");
    } finally {
      setMessagesLoading(false);
    }
  }

  // Send a message
  async function sendMessage(event) {
    event.preventDefault();

    if (!selectedInterest || !messageText.trim()) return;

    try {
      setSending(true);
      setChatError("");

      const response = await fetch(
        `${API}interests/${selectedInterest.id}/messages/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            message: messageText.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not send message.");
      }

      setMessages((previous) => [...previous, data]);
      setMessageText("");
    } catch (err) {
      setChatError(err.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  }

  const acceptedRequests = requests.filter(
    (item) => item.status === "accepted",
  );

  return (
    <section className="investor-section">
      {/* Admin conversation transparency notice */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "14px",
          padding: "16px 20px",
          marginBottom: "22px",
          background: "#f0fdf4",
          border: "1px solid #bbf7d0",
          borderRadius: "12px",
        }}
      >
        <span style={{ fontSize: "24px" }}>🛡️</span>

        <div>
          <h3
            style={{
              margin: "0 0 6px",
              color: "#166534",
              fontSize: "15px",
            }}
          >
            Conversation transparency
          </h3>

          <p
            style={{
              margin: 0,
              color: "#365b43",
              fontSize: "13px",
              lineHeight: "1.6",
            }}
          >
            For transparency and platform safety, authorized INNO BRIDGE
            administrators may review investor–startup conversations through
            Platform Management.
          </p>
        </div>
      </div>

      <div className="investor-section-heading">
        <div>
          <h2>
            {role === "startup"
              ? "Investor Connection Requests"
              : "My Startup Connections"}
          </h2>

          <p>
            {role === "startup"
              ? "See investors interested in your startup ideas."
              : "Track approved connections and communicate with startups."}
          </p>
        </div>

        <button
          type="button"
          className="investor-refresh-button"
          onClick={loadRequests}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {error && (
        <p className="investor-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading connection requests...</p>
      ) : requests.length === 0 ? (
        <div className="investor-empty">
          <span>🤝</span>
          <h3>No connection requests yet</h3>
          <p>
            {role === "startup"
              ? "Investor requests will appear here when someone expresses interest in your idea."
              : "Express interest in a startup idea to start a connection."}
          </p>
        </div>
      ) : (
        <div className="investor-startup-grid">
          {requests.map((item) => (
            <article className="investor-interest-card" key={item.id}>
              <h3>{item.idea_title}</h3>

              {role === "startup" ? (
                <>
                  <p>
                    <strong>Investor:</strong>{" "}
                    {item.investor_name || item.investor_username}
                  </p>

                  {item.status === "accepted" && (
                    <p>
                      <strong>Email:</strong>{" "}
                      {item.investor_email || "Not provided"}
                    </p>
                  )}
                </>
              ) : (
                <p>
                  <strong>Startup:</strong> {item.startup_name}
                </p>
              )}

              <div className="investor-interest-status">
                <span>Connection status</span>

                <strong className={`interest-status-${item.status}`}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </strong>
              </div>

              {item.status === "pending" && (
                <p>Waiting for the administrator to review this request.</p>
              )}

              {item.status === "declined" && (
                <p>This connection request was declined.</p>
              )}

              {item.status === "accepted" && (
                <button
                  type="button"
                  className="investor-interest-button"
                  onClick={() => openConversation(item)}
                >
                  Open Conversation
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      {selectedInterest && (
        <section className="investor-chat-panel">
          <div className="investor-section-heading">
            <div>
              <h2>Conversation</h2>
              <p>{selectedInterest.idea_title}</p>
            </div>

            <button
              type="button"
              className="investor-refresh-button"
              onClick={() => loadMessages(selectedInterest.id)}
              disabled={messagesLoading}
            >
              ↻ Refresh messages
            </button>
          </div>

          {chatError && (
            <p className="investor-error" role="alert">
              {chatError}
            </p>
          )}

          <div className="investor-chat-messages">
            {messagesLoading ? (
              <p>Loading messages...</p>
            ) : messages.length === 0 ? (
              <p>No messages yet. Start the conversation!</p>
            ) : (
              messages.map((item) => (
                <div
                  key={item.id}
                  className={
                    item.is_mine
                      ? "investor-chat-message mine"
                      : "investor-chat-message"
                  }
                >
                  <strong>{item.is_mine ? "You" : item.sender_username}</strong>

                  <p>{item.message}</p>

                  <small>{new Date(item.created_at).toLocaleString()}</small>
                </div>
              ))
            )}
          </div>

          <form className="investor-chat-form" onSubmit={sendMessage}>
            <textarea
              value={messageText}
              onChange={(event) => setMessageText(event.target.value)}
              placeholder="Write your message..."
              rows={3}
              maxLength={5000}
              required
            />

            <button
              type="submit"
              className="investor-interest-button"
              disabled={sending || !messageText.trim()}
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </section>
      )}
    </section>
  );
}

export default InvestorStartupConnections;
