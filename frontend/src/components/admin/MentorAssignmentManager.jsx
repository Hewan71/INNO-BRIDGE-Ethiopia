import { useCallback, useEffect, useState } from "react";

const MENTOR_API = "http://127.0.0.1:8000/api/mentors/";
const STARTUP_API = "http://127.0.0.1:8000/api/startups/";

function MentorAssignmentManager() {
  const [mentors, setMentors] = useState([]);
  const [startups, setStartups] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [mentorId, setMentorId] = useState("");
  const [startupId, setStartupId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setError("");
      const token = localStorage.getItem("token");

      const headers = {
        Authorization: `Token ${token}`,
      };

      const [mentorResponse, startupResponse, assignmentResponse] =
        await Promise.all([
          fetch(`${MENTOR_API}approved/`, { headers }),
          fetch(`${STARTUP_API}profiles/`, { headers }),
          fetch(`${MENTOR_API}assignments/`, { headers }),
        ]);

      const mentorData = await mentorResponse.json();
      const startupData = await startupResponse.json();
      const assignmentData = await assignmentResponse.json();

      if (!mentorResponse.ok || !startupResponse.ok || !assignmentResponse.ok) {
        throw new Error(
          mentorData.detail ||
            startupData.detail ||
            assignmentData.detail ||
            "Could not load assignment information.",
        );
      }

      setMentors(
        Array.isArray(mentorData) ? mentorData : mentorData.results || [],
      );

      setStartups(
        Array.isArray(startupData) ? startupData : startupData.results || [],
      );

      setAssignments(
        Array.isArray(assignmentData)
          ? assignmentData
          : assignmentData.results || [],
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function createAssignment(event) {
    event.preventDefault();

    if (!mentorId || !startupId) {
      setError("Please select both a mentor and a startup.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${MENTOR_API}assignments/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          mentor: Number(mentorId),
          startup: Number(startupId),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.non_field_errors?.[0] ||
            data.error ||
            "Could not assign mentor.",
        );
      }

      setMessage(`${data.mentor_name} was assigned to ${data.startup_name}.`);

      setMentorId("");
      setStartupId("");

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading mentor assignment information...</p>;

  return (
    <section className="dashboard-section">
      <h2>Assign Mentors to Startups</h2>

      <p>
        Select an approved mentor and a startup with an approved application.
      </p>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <form onSubmit={createAssignment}>
        <div>
          <label htmlFor="mentor-select">Choose Mentor</label>
          <select
            id="mentor-select"
            value={mentorId}
            onChange={(event) => setMentorId(event.target.value)}
            required
          >
            <option value="">Select an approved mentor</option>
            {mentors.map((mentor) => (
              <option key={mentor.id} value={mentor.id}>
                {mentor.full_name} — {mentor.expertise}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="startup-select">Choose Startup</label>
          <select
            id="startup-select"
            value={startupId}
            onChange={(event) => setStartupId(event.target.value)}
            required
          >
            <option value="">Select a startup</option>
            {startups.map((startup) => (
              <option key={startup.id} value={startup.id}>
                {startup.startup_name}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Assigning..." : "Assign Mentor"}
        </button>
      </form>

      {mentors.length === 0 && (
        <p>No approved and available mentors are currently available.</p>
      )}

      <h3>Current Mentor Assignments</h3>

      {assignments.length === 0 ? (
        <p>No mentor assignments have been created.</p>
      ) : (
        <div className="startup-grid">
          {assignments.map((assignment) => (
            <article className="startup-card" key={assignment.id}>
              <h4>{assignment.startup_name}</h4>

              <p>
                <strong>Mentor:</strong> {assignment.mentor_name}
              </p>

              <p>
                <strong>Mentor email:</strong> {assignment.mentor_email}
              </p>

              <p>
                <strong>Status:</strong> {assignment.status}
              </p>
            </article>
          ))}
        </div>
      )}

      <button type="button" onClick={fetchData}>
        Refresh assignments
      </button>
    </section>
  );
}

export default MentorAssignmentManager;
