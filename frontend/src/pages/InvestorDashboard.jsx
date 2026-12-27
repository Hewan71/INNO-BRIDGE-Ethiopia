import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/layouts/DashboardLayout.jsx";
import InvestorMentorshipProgress from "../components/InvestorMentorshipProgress";
import InvestorStartupConnections from "../components/InvestorStartupConnections";

const API = "http://127.0.0.1:8000/api/startups/";

function InvestorDashboard() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [savedStartups, setSavedStartups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("investorSavedStartups") || "[]");
    } catch {
      return [];
    }
  });

  const [myInterests, setMyInterests] = useState([]);
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestMessage, setInterestMessage] = useState("");
  const [interestError, setInterestError] = useState("");
  const [submittingId, setSubmittingId] = useState(null);

  // Load approved startups
  useEffect(() => {
    async function loadStartups() {
      const token = localStorage.getItem("token");

      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API}approved/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || data.error || "Unable to load startups.",
          );
        }

        setStartups(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message || "Unable to load startups.");
      } finally {
        setLoading(false);
      }
    }

    loadStartups();
  }, []);

  // Load investor interests
  const loadMyInterests = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setInterestError("Please log in again.");
      return;
    }

    try {
      setInterestLoading(true);
      setInterestError("");

      const response = await fetch(`${API}my-interests/`, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Unable to load your interests.",
        );
      }

      setMyInterests(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setInterestError(err.message || "Unable to load your interests.");
    } finally {
      setInterestLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyInterests();
  }, [loadMyInterests]);

  // Save or unsave an idea
  function toggleSave(id) {
    setSavedStartups((previous) => {
      const updated = previous.includes(id)
        ? previous.filter((savedId) => savedId !== id)
        : [...previous, id];

      localStorage.setItem("investorSavedStartups", JSON.stringify(updated));

      return updated;
    });
  }

  // Express interest in a startup
  async function expressInterest(applicationId) {
    const token = localStorage.getItem("token");

    if (!token) {
      setInterestError("Please log in before expressing interest.");
      setInterestMessage("");
      return;
    }

    try {
      setSubmittingId(applicationId);
      setInterestError("");
      setInterestMessage("");

      const response = await fetch(
        `${API}applications/${applicationId}/interest/`,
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
          data.error || data.detail || "Could not submit interest.",
        );
      }

      setInterestMessage(data.message || "Interest submitted successfully.");

      await loadMyInterests();
    } catch (err) {
      setInterestError(err.message || "Could not submit interest.");
    } finally {
      setSubmittingId(null);
    }
  }

  // Identify startups with submitted interests
  const interestedIds = useMemo(
    () => myInterests.map((interest) => String(interest.application_id)),
    [myInterests],
  );

  // Search approved startup ideas
  const filteredStartups = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return startups;

    return startups.filter((startup) =>
      [
        startup.idea_title,
        startup.problem,
        startup.solution,
        startup.target_customers,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [startups, search]);

  return (
    <DashboardLayout title="Investor Dashboard">
      <main className="investor-dashboard">
        {/* Welcome */}
        <header className="investor-welcome">
          <div>
            <span className="investor-eyebrow">INNO BRIDGE ETHIOPIA</span>
            <h1>Discover Your Next Investment</h1>
            <p>
              Explore promising Ethiopian startups, save interesting ideas, and
              connect with founders.
            </p>
          </div>

          <div className="investor-welcome-icon">↗</div>
        </header>

        {/* Statistics */}
        <section className="investor-stats">
          <article className="investor-stat">
            <span className="investor-stat-icon">🚀</span>
            <div>
              <p>Available Startups</p>
              <h2>{startups.length}</h2>
            </div>
          </article>

          <article className="investor-stat">
            <span className="investor-stat-icon">♥</span>
            <div>
              <p>Saved Ideas</p>
              <h2>{savedStartups.length}</h2>
            </div>
          </article>

          <article className="investor-stat">
            <span className="investor-stat-icon">🤝</span>
            <div>
              <p>My Interests</p>
              <h2>{myInterests.length}</h2>
            </div>
          </article>
        </section>

        {/* Explore Startups */}
        <section className="investor-section">
          <div className="investor-section-heading">
            <div>
              <h2>Explore Startups</h2>
              <p>Find innovative ideas that match your investment goals.</p>
            </div>
          </div>

          <input
            className="investor-search"
            type="search"
            placeholder="Search by startup, problem, solution..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {loading && <p>Loading approved startups...</p>}

          {error && (
            <p className="investor-error" role="alert">
              We couldn't load startups: {error}
            </p>
          )}

          {interestMessage && (
            <p className="investor-success" role="status">
              {interestMessage}
            </p>
          )}

          {interestError && (
            <p className="investor-error" role="alert">
              {interestError}
            </p>
          )}

          {!loading && !error && filteredStartups.length === 0 && (
            <div className="investor-empty">
              <span>🔎</span>
              <h3>No startups found</h3>
              <p>Try another search or check back later.</p>
            </div>
          )}

          <div className="investor-startup-grid">
            {filteredStartups.map((startup) => {
              const isSaved = savedStartups.includes(startup.id);
              const hasInterest = interestedIds.includes(String(startup.id));

              return (
                <article className="investor-startup-card" key={startup.id}>
                  <div className="investor-card-top">
                    <span className="investor-stage">
                      {startup.development_stage || "Early stage"}
                    </span>

                    <button
                      type="button"
                      className={`investor-save-button ${
                        isSaved ? "is-saved" : ""
                      }`}
                      onClick={() => toggleSave(startup.id)}
                    >
                      {isSaved ? "♥ Saved" : "♡ Save idea"}
                    </button>
                  </div>

                  <h3>{startup.idea_title}</h3>

                  <div className="investor-card-description">
                    <div>
                      <strong>Problem</strong>
                      <p>{startup.problem || "Not provided"}</p>
                    </div>

                    <div>
                      <strong>Solution</strong>
                      <p>{startup.solution || "Not provided"}</p>
                    </div>

                    <div>
                      <strong>Target customers</strong>
                      <p>{startup.target_customers || "Not provided"}</p>
                    </div>
                  </div>

                  <div className="investor-funding">
                    <span>Funding requested</span>
                    <strong>
                      {startup.funding_needed
                        ? `${Number(
                            startup.funding_needed,
                          ).toLocaleString()} ETB`
                        : "Not specified"}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className="investor-interest-button"
                    disabled={hasInterest || submittingId === startup.id}
                    onClick={() => expressInterest(startup.id)}
                  >
                    {submittingId === startup.id
                      ? "Submitting..."
                      : hasInterest
                        ? "✓ Interest submitted"
                        : "Express Interest"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Mentorship Progress */}
        <InvestorMentorshipProgress />

        {/* Startup Connections and Messaging */}
        <InvestorStartupConnections role="investor" />

        {/* My Investment Interests */}
        <section className="investor-section">
          <div className="investor-section-heading">
            <div>
              <h2>My Investment Interests</h2>
              <p>Track the startups you have expressed interest in.</p>
            </div>

            <button
              type="button"
              className="investor-refresh-button"
              onClick={loadMyInterests}
              disabled={interestLoading}
            >
              {interestLoading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {interestLoading && <p>Loading your interests...</p>}

          {interestError && (
            <p className="investor-error" role="alert">
              {interestError}
            </p>
          )}

          {myInterests.length === 0 && !interestLoading && (
            <div className="investor-empty">
              <span>🤝</span>
              <h3>No investment interests yet</h3>
              <p>Express interest in a startup to see it here.</p>
            </div>
          )}

          <div className="investor-startup-grid">
            {myInterests.map((interest) => (
              <article className="investor-interest-card" key={interest.id}>
                <h3>{interest.idea_title}</h3>

                <p>
                  <strong>Startup:</strong> {interest.startup_name}
                </p>

                <div className="investor-interest-status">
                  <span>Status</span>
                  <strong className={`interest-status-${interest.status}`}>
                    {interest.status
                      ? interest.status.charAt(0).toUpperCase() +
                        interest.status.slice(1)
                      : "Pending"}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
}

export default InvestorDashboard;
