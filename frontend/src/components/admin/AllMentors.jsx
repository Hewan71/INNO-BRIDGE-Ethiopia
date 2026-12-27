import { useCallback, useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/mentors/";

function AllMentors() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchMentors = useCallback(async () => {
    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API}profiles/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || "Could not load mentors.");
      }

      setMentors(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMentors();
  }, [fetchMentors]);

  async function reviewMentor(mentorId, decision) {
    try {
      setUpdatingId(mentorId);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API}profiles/${mentorId}/approval/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          approval_status: decision,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Could not update mentor.",
        );
      }

      setMessage(
        decision === "approved"
          ? "Mentor approved successfully."
          : "Mentor rejected successfully.",
      );

      await fetchMentors();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return <p>Loading mentors...</p>;
  }

  return (
    <section className="dashboard-section" id="mentors">
      <h2>Registered Mentors</h2>

      <p>Total registered mentors: {mentors.length}</p>

      {error && (
        <p role="alert" className="mentor-error">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="mentor-success">
          {message}
        </p>
      )}

      <button type="button" onClick={fetchMentors}>
        Refresh mentors
      </button>

      {mentors.length === 0 ? (
        <p>No mentors registered yet.</p>
      ) : (
        <div className="startup-grid">
          {mentors.map((mentor) => {
            const documents = mentor.documents || [];

            const cv = documents.find(
              (document) => document.document_type === "cv",
            );

            const certificates = documents.filter(
              (document) => document.document_type === "certificate",
            );

            const hasRequiredDocuments = Boolean(cv) && certificates.length > 0;

            return (
              <article className="startup-card" key={mentor.id}>
                <h3>{mentor.full_name}</h3>

                <p>
                  <strong>Email:</strong> {mentor.email || "Not provided"}
                </p>

                <p>
                  <strong>Expertise:</strong>{" "}
                  {mentor.expertise || "Not provided"}
                </p>

                <p>
                  <strong>Experience:</strong> {mentor.experience_years ?? 0}{" "}
                  years
                </p>

                <p>
                  <strong>Bio:</strong> {mentor.bio || "Not provided"}
                </p>

                <p>
                  <strong>Status:</strong> {mentor.approval_status}
                </p>

                <div className="mentor-documents">
                  <h4>Professional Documents</h4>

                  {cv ? (
                    <p>
                      <strong>CV:</strong>{" "}
                      <a href={cv.file_url} target="_blank" rel="noreferrer">
                        View / Download CV
                      </a>
                    </p>
                  ) : (
                    <p>CV not uploaded.</p>
                  )}

                  <p>
                    <strong>Certificates:</strong>
                  </p>

                  {certificates.length > 0 ? (
                    certificates.map((certificate, index) => (
                      <p key={certificate.id}>
                        Certificate {index + 1}:{" "}
                        <a
                          href={certificate.file_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View / Download
                        </a>
                      </p>
                    ))
                  ) : (
                    <p>No certificates uploaded.</p>
                  )}
                </div>

                {mentor.approval_status === "pending" && (
                  <div className="connection-actions">
                    <button
                      type="button"
                      disabled={
                        updatingId === mentor.id || !hasRequiredDocuments
                      }
                      onClick={() => reviewMentor(mentor.id, "approved")}
                    >
                      {updatingId === mentor.id ? "Updating..." : "Approve"}
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === mentor.id}
                      onClick={() => reviewMentor(mentor.id, "rejected")}
                    >
                      Reject
                    </button>

                    {!hasRequiredDocuments && (
                      <p>
                        Mentor must upload a CV and at least one certificate
                        before approval.
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AllMentors;
