import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/mentors/investor-progress/";

export default function InvestorMentorshipProgress() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgress() {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view mentorship progress.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(API, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || data.error || "Unable to load mentorship progress.",
          );
        }

        setAssignments(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  return (
    <section className="investor-section">
      <div className="investor-section-heading">
        <div>
          <h2>Mentorship & Startup Progress</h2>
          <p>Follow the progress of startups you have expressed interest in.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading mentorship progress...</p>
      ) : error ? (
        <p style={{ color: "crimson" }}>{error}</p>
      ) : assignments.length === 0 ? (
        <p>
          No mentorship progress is available yet for startups you are
          interested in.
        </p>
      ) : (
        assignments.map((item) => (
          <div
            key={item.assignment_id}
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "18px",
              color: "#1e293b",
            }}
          >
            <h3>{item.startup_name}</h3>

            <p>
              <strong>Industry:</strong> {item.industry}
            </p>

            <p>
              <strong>Location:</strong> {item.location}
            </p>

            <p>
              <strong>Mentor:</strong> {item.mentor_name}
            </p>

            <p>
              <strong>Expertise:</strong> {item.expertise}
            </p>

            <p>
              <strong>Mentorship status:</strong> {item.assignment_status}
            </p>

            <div style={{ margin: "18px 0" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "7px",
                }}
              >
                <strong>Startup progress</strong>
                <strong>{item.progress_percentage}%</strong>
              </div>

              <div
                style={{
                  width: "100%",
                  height: "12px",
                  background: "#e2e8f0",
                  borderRadius: "20px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${item.progress_percentage}%`,
                    height: "100%",
                    background: "#0f766e",
                    borderRadius: "20px",
                  }}
                />
              </div>
            </div>

            {item.milestone && (
              <p>
                <strong>Latest milestone:</strong> {item.milestone}
              </p>
            )}

            {item.feedback ? (
              <div
                style={{
                  background: "#f0fdfa",
                  padding: "14px",
                  borderRadius: "8px",
                  marginTop: "12px",
                }}
              >
                <strong>Mentor's shared update</strong>
                <p>{item.feedback}</p>

                {item.feedback_created_at && (
                  <small>
                    Updated:{" "}
                    {new Date(item.feedback_created_at).toLocaleDateString()}
                  </small>
                )}
              </div>
            ) : (
              <p style={{ color: "#64748b" }}>
                The mentor has not shared a progress update with investors yet.
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
}
