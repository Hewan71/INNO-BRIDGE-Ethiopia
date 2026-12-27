import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/mentors/";
const PROFILE_API = `${API}profiles/`;
const UPLOAD_API = `${API}documents/upload/`;
const DELETE_API = `${API}documents/`;

function MentorProfileForm() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    expertise: "",
    experience_years: "",
    bio: "",
    availability: true,
  });

  const [cv, setCv] = useState(null);
  const [certificates, setCertificates] = useState([]);

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Token ${token}`,
  };

  async function loadProfile() {
    const response = await fetch(PROFILE_API, { headers });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || data.error || "Could not load your mentor profile.",
      );
    }

    const profiles = Array.isArray(data) ? data : data.results || [];

    if (profiles.length > 0) {
      setProfile(profiles[0]);
    }
  }

  useEffect(() => {
    loadProfile()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function uploadDocument(file, documentType) {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("document_type", documentType);

    const response = await fetch(UPLOAD_API, {
      method: "POST",
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.detail || "Document upload failed.");
    }

    return data;
  }

  async function deleteDocument(documentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this uploaded document?",
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingDocumentId(documentId);

    try {
      const response = await fetch(`${DELETE_API}${documentId}/delete/`, {
        method: "DELETE",
        headers,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Could not delete this document.",
        );
      }

      setProfile((previous) => ({
        ...previous,
        documents: (previous.documents || []).filter(
          (document) => document.id !== documentId,
        ),
      }));

      setMessage("Document deleted successfully.");
    } catch (err) {
      setError(err.message || "Document deletion failed.");
    } finally {
      setDeletingDocumentId(null);
    }
  }

  async function submitProfile(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setSaving(true);

    try {
      if (!profile) {
        const response = await fetch(PROFILE_API, {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            experience_years: Number(form.experience_years),
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || JSON.stringify(data));
        }

        setProfile(data);
      }

      if (cv) {
        await uploadDocument(cv, "cv");
      }

      for (const certificate of certificates) {
        await uploadDocument(certificate, "certificate");
      }

      setCv(null);
      setCertificates([]);

      await loadProfile();

      setMessage(
        profile
          ? "Your documents were uploaded successfully!"
          : "Your profile and documents were submitted successfully!",
      );
    } catch (err) {
      setError(err.message || "Submission failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="mentor-profile-section">
        <p>Loading your profile...</p>
      </section>
    );
  }

  const documents = profile?.documents || [];

  const hasCV = documents.some((document) => document.document_type === "cv");

  const hasCertificate = documents.some(
    (document) => document.document_type === "certificate",
  );

  function getDocumentName(document) {
    const file = document.file || document.file_url || "";
    return file.split("/").pop() || "Uploaded document";
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString();
  }

  return (
    <section className="mentor-profile-section">
      {/* Page heading */}
      <div className="mentor-section-heading">
        <div>
          <span className="mentor-page-label">MENTOR ACCOUNT</span>
          <h2>
            {profile ? "My Mentor Profile" : "Complete Your Mentor Profile"}
          </h2>
          <p>Manage your professional information and supporting documents.</p>
        </div>
      </div>

      {error && (
        <div className="mentor-alert mentor-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="mentor-alert mentor-success" role="status">
          {message}
        </div>
      )}

      {/* New mentor profile */}
      {!profile && (
        <form onSubmit={submitProfile} className="mentor-profile-form">
          <div className="mentor-profile-card">
            <div className="mentor-profile-card-heading">
              <div>
                <span className="mentor-card-step">STEP 01</span>
                <h3>Professional Information</h3>
                <p className="mentor-card-description">
                  Tell us about your professional background and experience.
                </p>
              </div>
              <span className="mentor-profile-icon">👤</span>
            </div>

            <div className="mentor-form-grid">
              <label>
                Full name
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label>
                Area of expertise
                <input
                  name="expertise"
                  value={form.expertise}
                  onChange={handleChange}
                  placeholder="e.g. Business Development"
                  required
                />
              </label>

              <label>
                Years of experience
                <input
                  type="number"
                  name="experience_years"
                  min="0"
                  value={form.experience_years}
                  onChange={handleChange}
                  placeholder="e.g. 5"
                  required
                />
              </label>

              <label className="mentor-form-full">
                Professional biography
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe your professional experience and skills."
                />
              </label>
            </div>

            <label className="mentor-availability">
              <input
                type="checkbox"
                name="availability"
                checked={form.availability}
                onChange={handleChange}
              />
              Available to mentor startups
            </label>
          </div>

          <div className="mentor-profile-card">
            <div className="mentor-profile-card-heading">
              <div>
                <span className="mentor-card-step">STEP 02</span>
                <h3>Professional Documents</h3>
                <p className="mentor-card-description">
                  Upload your CV and certificates so the Admin can review your
                  qualifications.
                </p>
              </div>
              <span className="mentor-profile-icon">📄</span>
            </div>

            <div className="mentor-upload-grid">
              <label className="mentor-upload-box">
                <span className="mentor-upload-icon">📑</span>
                <strong>Upload your CV</strong>
                <small>PDF, DOC or DOCX</small>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(event) => setCv(event.target.files[0] || null)}
                  required
                />

                <span className="mentor-selected-file">
                  {cv ? cv.name : "Choose CV file"}
                </span>
              </label>

              <label className="mentor-upload-box">
                <span className="mentor-upload-icon">🏅</span>
                <strong>Upload certificates</strong>
                <small>PDF, DOC, DOCX, JPG or PNG</small>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  multiple
                  onChange={(event) =>
                    setCertificates(Array.from(event.target.files))
                  }
                  required
                />

                <span className="mentor-selected-file">
                  {certificates.length > 0
                    ? `${certificates.length} file(s) selected`
                    : "Choose certificate files"}
                </span>
              </label>
            </div>

            {certificates.length > 0 && (
              <div className="mentor-selected-files-list">
                {certificates.map((file, index) => (
                  <p key={`${file.name}-${index}`}>📎 {file.name}</p>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="mentor-primary-button"
            disabled={saving}
          >
            {saving ? "Submitting..." : "Submit Profile and Documents"}
          </button>
        </form>
      )}

      {/* Existing mentor profile */}
      {profile && (
        <div className="mentor-profile-grid">
          {/* Personal information */}
          <div className="mentor-profile-card">
            <div className="mentor-profile-card-heading">
              <div>
                <h3>Personal Information</h3>
                <p className="mentor-card-description">
                  Your registered professional details.
                </p>
              </div>
              <span className="mentor-profile-icon">👤</span>
            </div>

            <div className="mentor-information-list">
              <div>
                <span>Full name</span>
                <strong>{profile.full_name || "Not provided"}</strong>
              </div>

              <div>
                <span>Area of expertise</span>
                <strong>{profile.expertise || "Not provided"}</strong>
              </div>

              <div>
                <span>Experience</span>
                <strong>{profile.experience_years ?? 0} years</strong>
              </div>

              <div>
                <span>Approval status</span>
                <strong
                  className={`mentor-status mentor-status-${profile.approval_status}`}
                >
                  {profile.approval_status}
                </strong>
              </div>
            </div>

            {profile.bio && (
              <div className="mentor-profile-bio">
                <span>Professional biography</span>
                <p>{profile.bio}</p>
              </div>
            )}

            {profile.approval_status === "pending" && (
              <p className="mentor-status-message">
                Your profile is waiting for Admin approval.
              </p>
            )}

            {profile.approval_status === "approved" && (
              <p className="mentor-status-message">
                Your profile is approved. The Admin can now assign you a
                startup.
              </p>
            )}

            {profile.approval_status === "rejected" && (
              <p className="mentor-status-message">
                Your profile was rejected. Please contact the Admin for
                guidance.
              </p>
            )}
          </div>

          {/* Uploaded documents */}
          <div className="mentor-profile-card">
            <div className="mentor-profile-card-heading">
              <div>
                <h3>My Uploaded Documents</h3>
                <p className="mentor-card-description">
                  View your submitted CV and professional certificates.
                </p>
              </div>
              <span className="mentor-profile-icon">📁</span>
            </div>

            <div className="mentor-document-summary">
              <div>
                <strong>{hasCV ? "1" : "0"}</strong>
                <span>CV uploaded</span>
              </div>

              <div>
                <strong>
                  {
                    documents.filter(
                      (document) => document.document_type === "certificate",
                    ).length
                  }
                </strong>
                <span>Certificates</span>
              </div>
            </div>

            {documents.length === 0 ? (
              <p className="mentor-empty-message">No documents uploaded yet.</p>
            ) : (
              <div className="mentor-document-list">
                {documents.map((document) => (
                  <div className="mentor-uploaded-document" key={document.id}>
                    <div className="mentor-document-info">
                      <span className="mentor-document-icon">
                        {document.document_type === "cv" ? "📑" : "🏅"}
                      </span>

                      <div className="mentor-document-text">
                        <strong>
                          {document.document_type === "cv"
                            ? "Curriculum Vitae (CV)"
                            : "Professional Certificate"}
                        </strong>

                        <span className="mentor-document-filename">
                          {getDocumentName(document)}
                        </span>

                        <small>
                          Uploaded: {formatDate(document.uploaded_at)}
                        </small>

                        <a
                          href={document.file_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View document
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mentor-delete-button"
                      onClick={() => deleteDocument(document.id)}
                      disabled={deletingDocumentId === document.id || saving}
                    >
                      {deletingDocumentId === document.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload additional documents */}
          <form
            className="mentor-profile-card mentor-document-upload"
            onSubmit={submitProfile}
          >
            <div className="mentor-profile-card-heading">
              <div>
                <h3>Upload More Documents</h3>
                <p className="mentor-card-description">
                  Add or replace your CV and upload additional certificates.
                </p>
              </div>
              <span className="mentor-profile-icon">⬆️</span>
            </div>

            <div className="mentor-upload-grid">
              <label className="mentor-upload-box">
                <span className="mentor-upload-icon">📑</span>
                <strong>CV document</strong>
                <small>PDF, DOC or DOCX</small>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(event) => setCv(event.target.files[0] || null)}
                />

                <span className="mentor-selected-file">
                  {cv ? cv.name : "Choose CV file"}
                </span>
              </label>

              <label className="mentor-upload-box">
                <span className="mentor-upload-icon">🏅</span>
                <strong>Certificates</strong>
                <small>PDF, DOC, DOCX, JPG or PNG</small>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  multiple
                  onChange={(event) =>
                    setCertificates(Array.from(event.target.files))
                  }
                />

                <span className="mentor-selected-file">
                  {certificates.length > 0
                    ? `${certificates.length} file(s) selected`
                    : "Choose certificate files"}
                </span>
              </label>
            </div>

            {certificates.length > 0 && (
              <div className="mentor-selected-files-list">
                {certificates.map((file, index) => (
                  <p key={`${file.name}-${index}`}>📎 {file.name}</p>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="mentor-primary-button"
              disabled={
                saving ||
                deletingDocumentId !== null ||
                (!cv && certificates.length === 0)
              }
            >
              {saving ? "Uploading..." : "Upload Documents"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default MentorProfileForm;
