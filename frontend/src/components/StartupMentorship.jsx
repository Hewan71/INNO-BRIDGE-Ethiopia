import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/mentors/startup-mentorship/";

function StartupMentorship() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMentorship() {
    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(API, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Could not load mentorship information.",
        );
      }

      setAssignments(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMentorship();
  }, []);

  if (loading) return <p>Loading mentorship information...</p>;

  return (
    <section className="dashboard-section">
      <h2>My Mentorship</h2>

      <p>View your assigned mentor, startup progress, and guidance.</p>

      {error && <p role="alert">{error}</p>}

      <button type="button" onClick={loadMentorship}>
        Refresh mentorship
      </button>

      {assignments.length === 0 ? (
        <p>
          You do not have an assigned mentor yet. The MInT administrator will
          assign an approved mentor to your startup.
        </p>
      ) : (
        <div className="startup-grid">
          {assignments.map((item) => {
            const progress = Math.min(
              100,
              Math.max(0, Number(item.progress_percentage) || 0),
            );

            return (
              <article className="startup-card" key={item.assignment_id}>
                <h3>Your Mentor: {item.mentor_name}</h3>

                <p>
                  <strong>Email:</strong> {item.mentor_email}
                </p>

                <p>
                  <strong>Expertise:</strong> {item.expertise}
                </p>

                <p>
                  <strong>Assignment status:</strong> {item.assignment_status}
                </p>

                <div>
                  <p>
                    <strong>Progress:</strong> {progress}%
                  </p>

                  <div
                    style={{
                      height: "10px",
                      background: "#e5e7eb",
                      borderRadius: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "#16865e",
                        borderRadius: "10px",
                      }}
                    />
                  </div>
                </div>

                <p>
                  <strong>Latest milestone:</strong>{" "}
                  {item.milestone || "No milestone submitted yet"}
                </p>

                <p>
                  <strong>Mentor feedback:</strong>{" "}
                  {item.feedback || "No feedback submitted yet"}
                </p>

                <p>
                  <strong>Last updated:</strong>{" "}
                  {item.feedback_created_at
                    ? new Date(item.feedback_created_at).toLocaleString()
                    : "Not updated yet"}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default StartupMentorship;
