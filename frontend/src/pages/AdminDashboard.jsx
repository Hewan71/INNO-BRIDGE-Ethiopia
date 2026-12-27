import { useCallback, useEffect, useState } from "react";
import AdminConversationMonitoring from "../components/admin/AdminConversationMonitoring";
import AdminSidebar from "../components/admin/AdminSidebar";
import PendingApplications from "../components/admin/PendingApplications";
import DashboardLayout from "../components/layouts/DashboardLayout.jsx";
import AllStartups from "../components/admin/ALLStartups.jsx";
import AllMentors from "../components/admin/AllMentors";
import AllInvestors from "../components/admin/ALLInvestors.jsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import MentorAssignmentManager from "../components/admin/MentorAssignmentManager";
import ManageUsers from "../components/admin/ManageUsers";

const API = "http://127.0.0.1:8000/api/startups/";
const MENTOR_PROGRESS_API = "http://127.0.0.1:8000/api/mentors/admin/progress/";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_startups: 0,
    pending_applications: 0,
    approved_applications: 0,
    rejected_applications: 0,
  });

  const [interests, setInterests] = useState([]);
  const [mentorProgress, setMentorProgress] = useState([]);

  const [loading, setLoading] = useState(true);
  const [interestsLoading, setInterestsLoading] = useState(true);
  const [mentorProgressLoading, setMentorProgressLoading] = useState(true);

  const [error, setError] = useState("");
  const [interestError, setInterestError] = useState("");
  const [mentorProgressError, setMentorProgressError] = useState("");
  const [message, setMessage] = useState("");
  const [reviewingId, setReviewingId] = useState(null);
  const [mentorRefreshMessage, setMentorRefreshMessage] = useState("");

  const [expandedSections, setExpandedSections] = useState({
    management: true,
    applications: false,
    connections: false,
    mentorProgress: false,
    activity: false,
    reports: false,
  });

  // Individual sections inside Platform Management
  const [managementSections, setManagementSections] = useState({
    startups: false,
    mentors: false,
    assignments: false,
    investors: false,
    users: false,
  });

  const [pendingNavigation, setPendingNavigation] = useState("");

  const token = localStorage.getItem("token");

  function toggleSection(section) {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  }

  function toggleManagementSection(section) {
    setManagementSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  }

  // Sidebar navigation
  function handleSidebarNavigation(section) {
    const navigation = {
      Dashboard: { id: "dashboard" },

      Startups: {
        id: "startups",
        group: "management",
        item: "startups",
      },

      Mentors: {
        id: "mentors",
        group: "management",
        item: "mentors",
      },

      Investors: {
        id: "investors",
        group: "management",
        item: "investors",
      },

      Applications: {
        id: "applications",
        group: "applications",
      },

      Connections: {
        id: "connections",
        group: "connections",
      },

      "Mentor Progress": {
        id: "mentor-progress",
        group: "mentorProgress",
      },

      Activity: {
        id: "activity",
        group: "activity",
      },

      Reports: {
        id: "reports",
        group: "reports",
      },
    };

    const destination = navigation[section];

    if (!destination) return;

    if (destination.group) {
      setExpandedSections((previous) => ({
        ...previous,
        [destination.group]: true,
      }));
    }

    if (destination.item) {
      setManagementSections((previous) => ({
        ...previous,
        [destination.item]: true,
      }));
    }

    setPendingNavigation(destination.id);
  }

  // Scroll after the selected section opens
  useEffect(() => {
    if (!pendingNavigation) return;

    const target = document.getElementById(pendingNavigation);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    setPendingNavigation("");
  }, [expandedSections, managementSections, pendingNavigation]);

  // Load admin statistics
  useEffect(() => {
    async function fetchStats() {
      try {
        setError("");

        const response = await fetch(`${API}admin-stats/`, {
          headers: token ? { Authorization: `Token ${token}` } : {},
        });

        if (!response.ok) {
          throw new Error(`Failed to load statistics (${response.status})`);
        }

        const data = await response.json();

        setStats((previous) => ({
          ...previous,
          ...data,
        }));
      } catch (err) {
        setError(err.message || "Could not load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [token]);

  // Load investor connection requests
  const fetchInterests = useCallback(async () => {
    try {
      setInterestError("");

      const response = await fetch(`${API}admin/interests/`, {
        headers: token ? { Authorization: `Token ${token}` } : {},
      });

      if (!response.ok) {
        throw new Error(
          `Could not load investor interests (${response.status}).`,
        );
      }

      const data = await response.json();

      setInterests(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setInterestError(
        err.message || "Could not load investor interest requests.",
      );
    } finally {
      setInterestsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchInterests();
  }, [fetchInterests]);

  // Load latest mentor progress
  const fetchMentorProgress = useCallback(async () => {
    try {
      setMentorProgressError("");
      setMentorRefreshMessage("");
      setMentorProgressLoading(true);

      if (!token) {
        throw new Error("No login token found. Please log in again.");
      }

      const response = await fetch(MENTOR_PROGRESS_API, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            `Could not load mentor progress (${response.status}).`,
        );
      }

      const records = Array.isArray(data) ? data : data.results || [];

      setMentorProgress(records);

      setMentorRefreshMessage(
        `Mentor progress refreshed successfully. ${records.length} assignment(s) found.`,
      );
    } catch (err) {
      console.error("Mentor progress loading error:", err);

      setMentorProgressError(err.message || "Could not load mentor progress.");
    } finally {
      setMentorProgressLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMentorProgress();
  }, [fetchMentorProgress]);

  // Accept or decline an investor request
  async function reviewInterest(interestId, decision) {
    try {
      setReviewingId(interestId);
      setInterestError("");
      setMessage("");

      const response = await fetch(
        `${API}admin/interests/${interestId}/review/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            status: decision,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Could not update this request.",
        );
      }

      setMessage(
        decision === "accepted"
          ? "Investor interest accepted successfully."
          : "Investor interest declined successfully.",
      );

      await fetchInterests();
    } catch (err) {
      setInterestError(err.message || "Could not update the request.");
    } finally {
      setReviewingId(null);
    }
  }

  // Dashboard calculations
  const pendingInterests = interests.filter(
    (interest) => interest.status === "pending",
  );

  const totalInterests = interests.length;

  const acceptedInterests = interests.filter(
    (interest) => interest.status === "accepted",
  ).length;

  const declinedInterests = interests.filter(
    (interest) => interest.status === "declined",
  ).length;

  const completedAssignments = mentorProgress.filter(
    (item) => item.assignment_status === "completed",
  ).length;

  const activeAssignments = mentorProgress.filter(
    (item) => item.assignment_status === "active",
  ).length;

  const averageMentorProgress =
    mentorProgress.length === 0
      ? 0
      : Math.round(
          mentorProgress.reduce(
            (total, item) => total + (Number(item.progress_percentage) || 0),
            0,
          ) / mentorProgress.length,
        );

  const totalApplications =
    stats.pending_applications +
    stats.approved_applications +
    stats.rejected_applications;

  const approvalRate =
    totalApplications === 0
      ? 0
      : Math.round((stats.approved_applications / totalApplications) * 100);

  // Download PDF report
  function downloadReport() {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("INNO BRIDGE - Platform Report", 14, 20);

    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    const reportData = [
      ["Total Startups", stats.total_startups],
      ["Approved Applications", stats.approved_applications],
      ["Rejected Applications", stats.rejected_applications],
      ["Pending Investor Requests", pendingInterests.length],
      ["Total Investor Requests", totalInterests],
      ["Accepted Requests", acceptedInterests],
      ["Declined Requests", declinedInterests],
      ["Application Approval Rate", `${approvalRate}%`],
      ["Mentor Assignments", mentorProgress.length],
      ["Average Mentor Progress", `${averageMentorProgress}%`],
      ["Active Assignments", activeAssignments],
      ["Completed Assignments", completedAssignments],
    ];

    autoTable(doc, {
      startY: 40,
      head: [["Report", "Value"]],
      body: reportData,
      theme: "grid",
    });

    doc.save("INNO_BRIDGE_Platform_Report.pdf");
  }

  // Reusable management section heading
  function ManagementToggle({ section, title, description, id }) {
    const isOpen = managementSections[section];

    return (
      <button
        type="button"
        className="admin-management-toggle"
        onClick={() => toggleManagementSection(section)}
        aria-expanded={isOpen}
        aria-controls={`${id}-content`}
      >
        <span className="admin-management-toggle-text">
          <strong>{title}</strong>
          <small>{description}</small>
        </span>

        <span className="admin-management-toggle-icon">
          {isOpen ? "−" : "+"}
        </span>
      </button>
    );
  }

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="admin-container">
        <AdminSidebar onNavigate={handleSidebarNavigation} />

        <main className="admin-main">
          {/* Welcome */}
          <header className="admin-welcome" id="dashboard">
            <div>
              <span className="admin-eyebrow">
                MINISTRY OF INNOVATION AND TECHNOLOGY
              </span>

              <h1>Welcome, MInT Administrator</h1>

              <p>
                Manage Ethiopian startups, investors, mentors, and platform
                activities from one central dashboard.
              </p>
            </div>

            <div className="admin-welcome-icon">⚙</div>
          </header>

          {error && (
            <p role="alert" className="admin-error">
              {error}
            </p>
          )}

          {/* Main statistics */}
          <section className="admin-stat-grid">
            <article className="admin-stat-card">
              <span>🚀</span>
              <p>Total Startups</p>
              <h2>{loading ? "..." : stats.total_startups}</h2>
            </article>

            <article className="admin-stat-card">
              <span>⏳</span>
              <p>Pending Applications</p>
              <h2>{loading ? "..." : stats.pending_applications}</h2>
            </article>

            <article className="admin-stat-card">
              <span>✓</span>
              <p>Approved Applications</p>
              <h2>{loading ? "..." : stats.approved_applications}</h2>
            </article>

            <article className="admin-stat-card">
              <span>✕</span>
              <p>Rejected Applications</p>
              <h2>{loading ? "..." : stats.rejected_applications}</h2>
            </article>
          </section>

          {/* Platform Management */}
          <section className="admin-section">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("management")}
              aria-expanded={expandedSections.management}
            >
              <div>
                <h2>Platform Management</h2>
                <p>
                  Manage startups, mentors, investors, and registered users.
                </p>
              </div>

              <span>{expandedSections.management ? "−" : "+"}</span>
            </button>

            {expandedSections.management && (
              <div className="admin-management-content">
                <div className="admin-management-group" id="startups">
                  <ManagementToggle
                    section="startups"
                    id="startups"
                    title="Startup Management"
                    description="View and manage registered startups."
                  />

                  {managementSections.startups && (
                    <div
                      className="admin-management-panel"
                      id="startups-content"
                    >
                      <AllStartups />
                    </div>
                  )}
                </div>

                <div className="admin-management-group" id="mentors">
                  <ManagementToggle
                    section="mentors"
                    id="mentors"
                    title="Mentor Management"
                    description="View and manage registered mentors."
                  />

                  {managementSections.mentors && (
                    <div
                      className="admin-management-panel"
                      id="mentors-content"
                    >
                      <AllMentors />
                    </div>
                  )}
                </div>

                <div className="admin-management-group" id="mentor-assignments">
                  <ManagementToggle
                    section="assignments"
                    id="assignments"
                    title="Mentor Assignments"
                    description="Assign mentors to approved startups."
                  />

                  {managementSections.assignments && (
                    <div
                      className="admin-management-panel"
                      id="assignments-content"
                    >
                      <MentorAssignmentManager />
                    </div>
                  )}
                </div>

                <div className="admin-management-group" id="investors">
                  <ManagementToggle
                    section="investors"
                    id="investors"
                    title="Investor Management"
                    description="View and manage registered investors."
                  />

                  {managementSections.investors && (
                    <div
                      className="admin-management-panel"
                      id="investors-content"
                    >
                      <AllInvestors />
                    </div>
                  )}
                </div>

                <div className="admin-management-group" id="users">
                  <ManagementToggle
                    section="users"
                    id="users"
                    title="Registered Users"
                    description="Manage user accounts, status, and deletion requests."
                  />

                  {managementSections.users && (
                    <div className="admin-management-panel" id="users-content">
                      <ManageUsers />
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Startup Applications */}
          <section className="admin-section" id="applications">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("applications")}
              aria-expanded={expandedSections.applications}
            >
              <div>
                <h2>Startup Applications</h2>
                <p>Review and manage startup applications.</p>
              </div>

              <span>{expandedSections.applications ? "−" : "+"}</span>
            </button>

            {expandedSections.applications && (
              <div className="admin-section-content">
                <PendingApplications />
              </div>
            )}
          </section>

          {/* Investor Connection Requests */}
          <section className="admin-section" id="connections">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("connections")}
              aria-expanded={expandedSections.connections}
            >
              <div>
                <h2>Investor Connection Requests</h2>
                <p>
                  Review investors who want to connect with approved startup
                  ideas.
                </p>
              </div>

              <span>{expandedSections.connections ? "−" : "+"}</span>
            </button>

            {expandedSections.connections && (
              <div className="admin-section-content">
                {message && (
                  <p className="admin-success" role="status">
                    {message}
                  </p>
                )}

                {interestError && (
                  <p role="alert" className="admin-error">
                    {interestError}
                  </p>
                )}

                {interestsLoading ? (
                  <p>Loading investor requests...</p>
                ) : pendingInterests.length === 0 ? (
                  <p className="admin-empty">
                    There are no pending investor requests.
                  </p>
                ) : (
                  <div className="admin-card-grid">
                    {pendingInterests.map((interest) => (
                      <article className="admin-request-card" key={interest.id}>
                        <h3>{interest.idea_title}</h3>

                        <p>
                          <strong>Startup:</strong>{" "}
                          {interest.startup_name || "Not provided"}
                        </p>

                        <p>
                          <strong>Investor:</strong>{" "}
                          {interest.investor_name ||
                            interest.investor_username ||
                            "Investor"}
                        </p>

                        <p>
                          <strong>Email:</strong>{" "}
                          {interest.investor_email || "Not provided"}
                        </p>

                        <span className="admin-pending-badge">Pending</span>

                        <div className="connection-actions">
                          <button
                            type="button"
                            disabled={reviewingId === interest.id}
                            onClick={() =>
                              reviewInterest(interest.id, "accepted")
                            }
                          >
                            {reviewingId === interest.id
                              ? "Updating..."
                              : "Accept Connection"}
                          </button>

                          <button
                            type="button"
                            disabled={reviewingId === interest.id}
                            onClick={() =>
                              reviewInterest(interest.id, "declined")
                            }
                          >
                            Decline
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={fetchInterests}
                  disabled={interestsLoading}
                >
                  {interestsLoading ? "Refreshing..." : "↻ Refresh requests"}
                </button>

                <hr />

                <AdminConversationMonitoring />
              </div>
            )}
          </section>

          {/* Mentor Progress Monitoring */}
          <section className="admin-section" id="mentor-progress">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("mentorProgress")}
              aria-expanded={expandedSections.mentorProgress}
            >
              <div>
                <h2>Mentor Progress Monitoring</h2>
                <p>
                  Monitor assigned mentors, startup milestones, and feedback.
                </p>
              </div>

              <span>{expandedSections.mentorProgress ? "−" : "+"}</span>
            </button>

            {expandedSections.mentorProgress && (
              <div className="admin-section-content">
                {mentorProgressError && (
                  <p role="alert" className="admin-error">
                    {mentorProgressError}
                  </p>
                )}

                {mentorRefreshMessage && (
                  <p role="status" className="admin-success">
                    {mentorRefreshMessage}
                  </p>
                )}

                {mentorProgressLoading ? (
                  <p>Loading mentor progress...</p>
                ) : mentorProgress.length === 0 ? (
                  <p className="admin-empty">
                    No mentor assignments are available yet.
                  </p>
                ) : (
                  <div className="admin-card-grid">
                    {mentorProgress.map((item) => {
                      const progress = Math.min(
                        100,
                        Math.max(0, Number(item.progress_percentage) || 0),
                      );

                      return (
                        <article
                          className="admin-mentor-card"
                          key={item.assignment_id}
                        >
                          <h3>{item.startup_name || "Unnamed startup"}</h3>

                          <p>
                            <strong>Mentor:</strong>{" "}
                            {item.mentor_name || "Not provided"}
                          </p>

                          <p>
                            <strong>Mentor email:</strong>{" "}
                            {item.mentor_email || "Not provided"}
                          </p>

                          <p>
                            <strong>Industry:</strong>{" "}
                            {item.industry || "Not provided"}
                          </p>

                          <p>
                            <strong>Assignment status:</strong>{" "}
                            {item.assignment_status || "Unknown"}
                          </p>

                          <div className="admin-progress-heading">
                            <strong>Startup Progress</strong>
                            <strong>{progress}%</strong>
                          </div>

                          <div
                            className="admin-progress-track"
                            role="progressbar"
                            aria-label={`Progress for ${
                              item.startup_name || "startup"
                            }`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={progress}
                          >
                            <div
                              className="admin-progress-fill"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <p>
                            <strong>Latest milestone:</strong>{" "}
                            {item.milestone || "No milestone submitted"}
                          </p>

                          <p>
                            <strong>Mentor feedback:</strong>{" "}
                            {item.feedback || "No feedback submitted yet"}
                          </p>

                          <p>
                            <strong>Last update:</strong>{" "}
                            {item.feedback_created_at
                              ? new Date(
                                  item.feedback_created_at,
                                ).toLocaleString()
                              : "Not updated yet"}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={fetchMentorProgress}
                  disabled={mentorProgressLoading}
                >
                  {mentorProgressLoading
                    ? "Refreshing..."
                    : "↻ Refresh mentor progress"}
                </button>
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="admin-section" id="activity">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("activity")}
              aria-expanded={expandedSections.activity}
            >
              <div>
                <h2>Recent Activity</h2>
                <p>Overview of current platform activities.</p>
              </div>

              <span>{expandedSections.activity ? "−" : "+"}</span>
            </button>

            {expandedSections.activity && (
              <div className="admin-section-content">
                <div className="admin-activity-box">
                  Startup statistics, investor connection requests, and mentor
                  progress are available in the sections above.
                </div>
              </div>
            )}
          </section>

          {/* Platform Reports */}
          <section className="admin-section" id="reports">
            <button
              type="button"
              className="admin-collapse-button"
              onClick={() => toggleSection("reports")}
              aria-expanded={expandedSections.reports}
            >
              <div>
                <h2>Platform Reports</h2>
                <p>Overview of INNO BRIDGE platform performance.</p>
              </div>

              <span>{expandedSections.reports ? "−" : "+"}</span>
            </button>

            {expandedSections.reports && (
              <div className="admin-section-content">
                <div className="admin-report-grid">
                  <div className="admin-report-item">
                    <span>Total Startups</span>
                    <strong>{loading ? "..." : stats.total_startups}</strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Approved Applications</span>
                    <strong>
                      {loading ? "..." : stats.approved_applications}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Rejected Applications</span>
                    <strong>
                      {loading ? "..." : stats.rejected_applications}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Pending Investor Requests</span>
                    <strong>
                      {interestsLoading ? "..." : pendingInterests.length}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Mentor Assignments</span>
                    <strong>
                      {mentorProgressLoading ? "..." : mentorProgress.length}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Application Approval Rate</span>
                    <strong>{loading ? "..." : `${approvalRate}%`}</strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Total Investor Requests</span>
                    <strong>{interestsLoading ? "..." : totalInterests}</strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Accepted Requests</span>
                    <strong>
                      {interestsLoading ? "..." : acceptedInterests}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Declined Requests</span>
                    <strong>
                      {interestsLoading ? "..." : declinedInterests}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Average Mentor Progress</span>
                    <strong>
                      {mentorProgressLoading
                        ? "..."
                        : `${averageMentorProgress}%`}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Active Assignments</span>
                    <strong>
                      {mentorProgressLoading ? "..." : activeAssignments}
                    </strong>
                  </div>

                  <div className="admin-report-item">
                    <span>Completed Assignments</span>
                    <strong>
                      {mentorProgressLoading ? "..." : completedAssignments}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="admin-download-button"
                  onClick={downloadReport}
                >
                  ↓ Download Platform Report (PDF)
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;
