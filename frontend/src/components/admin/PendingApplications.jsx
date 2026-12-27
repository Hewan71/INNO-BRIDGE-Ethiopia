import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000/api/startups";

function PendingApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
    };
  };

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/pending-applications/`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Could not load applications (${response.status}).`);
      }

      const data = await response.json();
      setApplications(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message || "Failed to fetch applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const reviewApplication = async (id, status) => {
    let rejection_reason = "";

    if (status === "rejected") {
      const reason = window.prompt(
        "Enter the reason for rejecting this application:",
      );

      if (reason === null) return;

      if (!reason.trim()) {
        window.alert("Please provide a rejection reason.");
        return;
      }

      rejection_reason = reason.trim();
    }

    try {
      const response = await fetch(`${API_URL}/applications/${id}/review/`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status, rejection_reason }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Could not update application (${response.status}).`,
        );
      }

      window.alert(`Application ${status} successfully.`);
      await loadApplications();
    } catch (err) {
      window.alert(err.message || "Something went wrong.");
    }
  };

  if (loading) {
    return (
      <section className="dashboard-section">
        <h2>Pending Applications</h2>
        <p>Loading applications...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="dashboard-section">
        <h2>Pending Applications</h2>
        <p role="alert">{error}</p>
        <button type="button" onClick={loadApplications}>
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="dashboard-section">
      <h2>Pending Applications</h2>

      {applications.length === 0 ? (
        <p>No pending applications yet.</p>
      ) : (
        applications.map((application) => (
          <article className="application-box" key={application.id}>
            <h3>{application.idea_title}</h3>

            <p>
              <strong>Funding needed:</strong> {application.funding_needed} ETB
            </p>
            <p>
              <strong>Status:</strong> {application.status}
            </p>
            <p>
              <strong>Development stage:</strong>{" "}
              {application.development_stage}
            </p>
            <p>
              <strong>Problem:</strong> {application.problem}
            </p>
            <p>
              <strong>Solution:</strong> {application.solution}
            </p>

            <div className="application-actions">
              <button
                type="button"
                onClick={() => reviewApplication(application.id, "approved")}
              >
                Approve
              </button>

              <button
                type="button"
                onClick={() => reviewApplication(application.id, "rejected")}
              >
                Reject
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}

export default PendingApplications;
