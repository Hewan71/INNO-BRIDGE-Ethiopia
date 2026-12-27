import { useEffect, useState } from "react";
import DashboardLayout from "../components/layouts/DashboardLayout.jsx";
import StartupMentorship from "../components/StartupMentorship";
import InvestorStartupConnections from "../components/InvestorStartupConnections";
const API_URL = "http://127.0.0.1:8000/api/startups";

function StartupDashboard() {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profileForm, setProfileForm] = useState({
    startup_name: "",
    founder_name: "",
    industry: "",
    location: "",
    description: "",
    contact_email: localStorage.getItem("email") || "",
    website: "",
  });

  const [ideaForm, setIdeaForm] = useState({
    idea_title: "",
    problem: "",
    solution: "",
    target_customers: "",
    business_model: "",
    development_stage: "Idea",
    funding_needed: "",
  });

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Token ${token}` } : {}),
  };

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [profileResponse, applicationResponse] = await Promise.all([
        fetch(`${API_URL}/profiles/`, { headers }),
        fetch(`${API_URL}/applications/`, { headers }),
      ]);

      if (!profileResponse.ok || !applicationResponse.ok) {
        throw new Error("Could not load startup data. Please try again.");
      }

      const profiles = await profileResponse.json();
      const allApplications = await applicationResponse.json();

      const profileList = Array.isArray(profiles)
        ? profiles
        : profiles.results || [];

      const applicationList = Array.isArray(allApplications)
        ? allApplications
        : allApplications.results || [];

      // Find the profile belonging to the logged-in user.
      const myProfile = profileList.find(
        (item) => String(item.user) === String(localStorage.getItem("userId")),
      );

      setProfile(myProfile || null);

      if (myProfile) {
        setProfileForm({
          startup_name: myProfile.startup_name || "",
          founder_name: myProfile.founder_name || "",
          industry: myProfile.industry || "",
          location: myProfile.location || "",
          description: myProfile.description || "",
          contact_email: myProfile.contact_email || "",
          website: myProfile.website || "",
        });

        setApplications(
          applicationList.filter(
            (item) => String(item.startup) === String(myProfile.id),
          ),
        );
      } else {
        setApplications([]);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateProfileForm(event) {
    setProfileForm({
      ...profileForm,
      [event.target.name]: event.target.value,
    });
  }

  function updateIdeaForm(event) {
    setIdeaForm({
      ...ideaForm,
      [event.target.name]: event.target.value,
    });
  }

  async function saveProfile(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/profiles/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...profileForm,
          user: Number(localStorage.getItem("userId")),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          JSON.stringify(data) || "Could not create startup profile.",
        );
      }

      setMessage("Startup profile created successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not save profile.");
    }
  }

  async function submitIdea(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!profile) {
      setError("Please create your startup profile first.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/applications/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...ideaForm,
          startup: profile.id,
          funding_needed: Number(ideaForm.funding_needed),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data) || "Could not submit idea.");
      }

      setMessage("Your startup idea was submitted successfully.");
      setIdeaForm({
        idea_title: "",
        problem: "",
        solution: "",
        target_customers: "",
        business_model: "",
        development_stage: "Idea",
        funding_needed: "",
      });

      await loadData();
    } catch (err) {
      setError(err.message || "Could not submit idea.");
    }
  }

  if (loading) {
    return (
      <main style={{ padding: "30px" }}>Loading startup dashboard...</main>
    );
  }

  return (
    <DashboardLayout title="Startup Dashboard">
      <main className="startup-dashboard">
        {/* Welcome */}
        <section className="startup-welcome">
          <div>
            <span className="startup-eyebrow">STARTUP WORKSPACE</span>
            <h1>
              Welcome{profile ? `, ${profile.startup_name}` : " to INNO BRIDGE"}
            </h1>

            <p>
              Manage your startup, share ideas, and track your opportunities.
            </p>
          </div>
          <div className="startup-welcome-icon">🚀</div>
        </section>

        {/* Messages */}
        {message && <div className="startup-success">{message}</div>}
        {error && (
          <div className="startup-error" role="alert">
            {error}
          </div>
        )}

        {/* Summary cards */}
        <section className="startup-stats">
          <article className="startup-stat-card">
            <span className="startup-stat-icon">🏢</span>
            <div>
              <p>Startup Profile</p>
              <h2>{profile ? "Created" : "Not created"}</h2>
            </div>
          </article>

          <article className="startup-stat-card">
            <span className="startup-stat-icon">📄</span>
            <div>
              <p>Submitted Ideas</p>
              <h2>{applications.length}</h2>
            </div>
          </article>

          <article className="startup-stat-card">
            <span className="startup-stat-icon">⏳</span>
            <div>
              <p>Pending Applications</p>
              <h2>
                {
                  applications.filter(
                    (item) => String(item.status).toLowerCase() === "pending",
                  ).length
                }
              </h2>
            </div>
          </article>
        </section>

        {/* Create Profile */}
        {!profile && (
          <section className="startup-panel">
            <div className="startup-section-heading">
              <div>
                <span>GET STARTED</span>
                <h2>Create Your Startup Profile</h2>
                <p>Tell investors and mentors about your startup.</p>
              </div>
            </div>

            <form className="startup-form" onSubmit={saveProfile}>
              <div className="startup-form-grid">
                {[
                  ["startup_name", "Startup name"],
                  ["founder_name", "Founder name"],
                  ["industry", "Industry"],
                  ["location", "City or location"],
                  ["contact_email", "Contact email"],
                  ["website", "Website (optional)"],
                ].map(([name, label]) => (
                  <div className="startup-field" key={name}>
                    <label htmlFor={name}>{label}</label>
                    <input
                      id={name}
                      name={name}
                      type={name === "contact_email" ? "email" : "text"}
                      value={profileForm[name]}
                      onChange={updateProfileForm}
                      required={name !== "website"}
                      placeholder={`Enter ${label.toLowerCase()}`}
                    />
                  </div>
                ))}
              </div>

              <div className="startup-field">
                <label htmlFor="description">Startup description</label>
                <textarea
                  id="description"
                  name="description"
                  value={profileForm.description}
                  onChange={updateProfileForm}
                  required
                  rows={4}
                  placeholder="Describe your startup and what it does..."
                />
              </div>

              <button className="startup-primary-button" type="submit">
                Save Startup Profile
              </button>
            </form>
          </section>
        )}

        {/* Existing Profile */}
        {profile && (
          <>
            <section className="startup-panel startup-profile-panel">
              <div className="startup-section-heading">
                <div>
                  <span>YOUR BUSINESS</span>
                  <h2>{profile.startup_name}</h2>
                </div>
                <span className="startup-profile-badge">Profile Created</span>
              </div>

              <p className="startup-profile-description">
                {profile.description}
              </p>

              <div className="startup-profile-details">
                <div>
                  <span>INDUSTRY</span>
                  <strong>{profile.industry}</strong>
                </div>
                <div>
                  <span>LOCATION</span>
                  <strong>{profile.location}</strong>
                </div>
                <div>
                  <span>FOUNDER</span>
                  <strong>{profile.founder_name}</strong>
                </div>
              </div>
            </section>

            {/* Submit Idea */}
            <section className="startup-panel">
              <div className="startup-section-heading">
                <div>
                  <span>SHARE YOUR OPPORTUNITY</span>
                  <h2>Submit a Startup Idea</h2>
                  <p>Present your business idea to potential investors.</p>
                </div>
                <span className="startup-heading-icon">💡</span>
              </div>

              <form className="startup-form" onSubmit={submitIdea}>
                <div className="startup-field">
                  <label htmlFor="idea_title">Idea title</label>
                  <input
                    id="idea_title"
                    name="idea_title"
                    value={ideaForm.idea_title}
                    onChange={updateIdeaForm}
                    required
                    placeholder="Enter your startup idea title"
                  />
                </div>

                {[
                  ["problem", "What problem are you solving?"],
                  ["solution", "Describe your solution"],
                  ["target_customers", "Who are your target customers?"],
                  ["business_model", "How will your business earn money?"],
                ].map(([name, label]) => (
                  <div className="startup-field" key={name}>
                    <label htmlFor={name}>{label}</label>
                    <textarea
                      id={name}
                      name={name}
                      value={ideaForm[name]}
                      onChange={updateIdeaForm}
                      required
                      rows={3}
                      placeholder="Write your answer here..."
                    />
                  </div>
                ))}

                <div className="startup-form-grid">
                  <div className="startup-field">
                    <label htmlFor="development_stage">Development stage</label>
                    <select
                      id="development_stage"
                      name="development_stage"
                      value={ideaForm.development_stage}
                      onChange={updateIdeaForm}
                    >
                      <option value="Idea">Idea</option>
                      <option value="Prototype">Prototype</option>
                      <option value="MVP">MVP</option>
                      <option value="Operating">Operating</option>
                    </select>
                  </div>

                  <div className="startup-field">
                    <label htmlFor="funding_needed">Funding needed (ETB)</label>
                    <input
                      id="funding_needed"
                      name="funding_needed"
                      type="number"
                      min="0"
                      step="0.01"
                      value={ideaForm.funding_needed}
                      onChange={updateIdeaForm}
                      required
                      placeholder="e.g. 50000"
                    />
                  </div>
                </div>

                <button className="startup-primary-button" type="submit">
                  Submit Startup Idea →
                </button>
              </form>
            </section>

            {/* Applications */}
            <section className="startup-panel">
              <div className="startup-section-heading">
                <div>
                  <span>TRACK YOUR PROGRESS</span>
                  <h2>My Applications</h2>
                  <p>Check the status of your submitted ideas.</p>
                </div>
              </div>

              {applications.length === 0 ? (
                <div className="startup-empty">
                  <span>📋</span>
                  <h3>No applications yet</h3>
                  <p>Submit your first startup idea to get started.</p>
                </div>
              ) : (
                <div className="startup-applications">
                  {applications.map((application) => (
                    <article
                      className="startup-application-card"
                      key={application.id}
                    >
                      <div>
                        <h3>{application.idea_title}</h3>
                        <p>
                          Funding requested:{" "}
                          <strong>{application.funding_needed} ETB</strong>
                        </p>
                        {application.rejection_reason && (
                          <p className="startup-rejection">
                            Reason: {application.rejection_reason}
                          </p>
                        )}
                      </div>

                      <span
                        className={`startup-status startup-status-${String(
                          application.status,
                        ).toLowerCase()}`}
                      >
                        {application.status}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </section>
            <StartupMentorship />

            {/* Investor connections and messaging */}
            <InvestorStartupConnections role="startup" />
          </>
        )}
      </main>
    </DashboardLayout>
  );
}
export default StartupDashboard;
