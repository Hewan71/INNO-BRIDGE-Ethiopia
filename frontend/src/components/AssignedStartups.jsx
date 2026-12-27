import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/mentors";

function AssignedStartupCard({ assignment, token }) {
  const [progress, setProgress] = useState(0);
  const [milestone, setMilestone] = useState("");
  const [feedback, setFeedback] = useState("");
  const [visibleToInvestors, setVisibleToInvestors] = useState(false);
  const [feedbackId, setFeedbackId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showIdeas, setShowIdeas] = useState(false);

  useEffect(() => {
    async function loadFeedback() {
      try {
        const response = await fetch(`${API}/feedback/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load saved feedback.");
        }

        const entries = Array.isArray(data) ? data : data.results || [];

        const existing = entries
          .filter((item) => String(item.assignment) === String(assignment.id))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

        if (existing) {
          setFeedbackId(existing.id);
          setProgress(existing.progress_percentage);
          setMilestone(existing.milestone || "");
          setFeedback(existing.feedback || "");
          setVisibleToInvestors(existing.visible_to_investors || false);
        }
      } catch (err) {
        setError(err.message || "Unable to load feedback.");
      } finally {
        setLoadingFeedback(false);
      }
    }

    loadFeedback();
  }, [assignment.id, token]);

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        assignment: assignment.id,
        progress_percentage: Number(progress),
        milestone,
        feedback,
        visible_to_investors: visibleToInvestors,
      };

      const url = feedbackId
        ? `${API}/feedback/${feedbackId}/`
        : `${API}/feedback/`;

      const response = await fetch(url, {
        method: feedbackId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            "Unable to save feedback. Check the Django API.",
        );
      }

      if (data.id) {
        setFeedbackId(data.id);
      }

      setMessage(
        feedbackId
          ? "Progress and feedback updated successfully!"
          : "Progress and feedback saved successfully!",
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  const ideas = assignment.approved_applications || [];

  return (
    <article className="mentor-startup-card">
      {/* Startup heading */}
      <div className="mentor-startup-card-header">
        <div className="mentor-startup-heading">
          <span className="mentor-startup-label">ASSIGNED STARTUP</span>

          <h3>{assignment.startup_name}</h3>

          <p className="mentor-startup-subtitle">
            {assignment.industry || "Industry not specified"}
            {assignment.location && ` · ${assignment.location}`}
          </p>
        </div>

        <span className="mentor-assignment-status">{assignment.status}</span>
      </div>

      {/* Startup information */}
      <section className="mentor-startup-details-section">
        <h4 className="mentor-section-title">Startup Information</h4>

        <div className="mentor-startup-details">
          <div>
            <span>Founder</span>
            <strong>{assignment.founder_name || "Not provided"}</strong>
          </div>

          <div>
            <span>Contact email</span>
            <strong>{assignment.contact_email || "Not provided"}</strong>
          </div>

          <div>
            <span>Website</span>
            <strong>
              {assignment.website ? (
                <a href={assignment.website} target="_blank" rel="noreferrer">
                  Visit website
                </a>
              ) : (
                "Not provided"
              )}
            </strong>
          </div>
        </div>
      </section>

      {/* Description */}
      {assignment.description && (
        <section className="mentor-startup-description">
          <h4>About the Startup</h4>
          <p>{assignment.description}</p>
        </section>
      )}

      {/* Approved business ideas */}
      <section className="mentor-startup-ideas">
        <div className="mentor-ideas-heading">
          <div>
            <h4>Approved Business Ideas</h4>
            <p>
              {ideas.length} approved {ideas.length === 1 ? "idea" : "ideas"}
            </p>
          </div>

          {ideas.length > 0 && (
            <button
              type="button"
              className="mentor-ideas-toggle"
              onClick={() => setShowIdeas((previous) => !previous)}
              aria-expanded={showIdeas}
            >
              {showIdeas ? "Hide ideas ▲" : "View ideas ▼"}
            </button>
          )}
        </div>

        {ideas.length === 0 ? (
          <p className="mentor-empty-message">
            No approved business ideas available.
          </p>
        ) : (
          showIdeas && (
            <div className="mentor-idea-list">
              {ideas.map((idea) => (
                <div className="mentor-idea-card" key={idea.id}>
                  <h5>{idea.idea_title}</h5>

                  <div className="mentor-idea-details">
                    <div>
                      <span>Problem</span>
                      <p>{idea.problem || "Not provided"}</p>
                    </div>

                    <div>
                      <span>Proposed solution</span>
                      <p>{idea.solution || "Not provided"}</p>
                    </div>

                    <div>
                      <span>Target customers</span>
                      <p>{idea.target_customers || "Not provided"}</p>
                    </div>

                    <div>
                      <span>Business model</span>
                      <p>{idea.business_model || "Not provided"}</p>
                    </div>

                    <div>
                      <span>Development stage</span>
                      <p>{idea.development_stage || "Not provided"}</p>
                    </div>

                    <div>
                      <span>Funding needed</span>
                      <p>
                        {idea.funding_needed ?? "Not provided"}
                        {idea.funding_needed != null && " ETB"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </section>

      {/* Mentor progress and feedback */}
      <section className="mentor-progress-section">
        <div className="mentor-progress-heading">
          <div>
            <h4>Progress & Mentor Feedback</h4>
            <p>Track startup development and provide professional guidance.</p>
          </div>

          <span className="mentor-progress-number">{progress}%</span>
        </div>

        {loadingFeedback ? (
          <p className="mentor-loading-feedback">Loading saved progress...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mentor-feedback-form">
            {feedbackId && (
              <p className="mentor-saved-indicator">
                Previously saved progress loaded.
              </p>
            )}

            <div className="mentor-progress-control">
              <label htmlFor={`progress-${assignment.id}`}>
                Progress completion
              </label>

              <input
                id={`progress-${assignment.id}`}
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(event) => setProgress(Number(event.target.value))}
              />

              <div className="mentor-progress-scale">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <label className="mentor-form-field">
              Milestone
              <input
                type="text"
                value={milestone}
                onChange={(event) => setMilestone(event.target.value)}
                placeholder="e.g. Completed business plan"
                maxLength={200}
              />
            </label>

            <label className="mentor-form-field">
              Mentor feedback
              <textarea
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Describe the startup's progress and next steps..."
                required
                rows={4}
              />
            </label>

            {/* Investor visibility */}
            <label className="mentor-investor-visibility">
              <input
                type="checkbox"
                checked={visibleToInvestors}
                onChange={(event) =>
                  setVisibleToInvestors(event.target.checked)
                }
              />

              <span>
                <strong>Share this update with investors</strong>
                <small>
                  Investors interested in this startup can see this update when
                  selected.
                </small>
              </span>
            </label>

            {message && (
              <p className="mentor-success" role="status">
                {message}
              </p>
            )}

            {error && (
              <p className="mentor-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mentor-primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : feedbackId
                  ? "Update Progress & Feedback"
                  : "Save Progress & Feedback"}
            </button>
          </form>
        )}
      </section>
    </article>
  );
}

export default function AssignedStartups() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAssignments() {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view your assigned startups.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API}/my-assignments/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load your assignments.");
        }

        setStartups(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchAssignments();
  }, []);

  if (loading) {
    return (
      <div className="mentor-empty-state">
        Loading your assigned startups...
      </div>
    );
  }

  if (error) {
    return <div className="mentor-alert mentor-error">{error}</div>;
  }

  const token = localStorage.getItem("token");

  if (startups.length === 0) {
    return (
      <div className="mentor-empty-state">
        <div className="mentor-empty-icon">🚀</div>
        <h3>No startups assigned yet</h3>
        <p>When the Admin assigns a startup to you, it will appear here.</p>
      </div>
    );
  }

  return (
    <div className="mentor-startups-list">
      {startups.map((assignment) => (
        <AssignedStartupCard
          key={assignment.id}
          assignment={assignment}
          token={token}
        />
      ))}
    </div>
  );
}
