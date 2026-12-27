import AssignedStartups from "../components/AssignedStartups";
import DashboardLayout from "../components/layouts/DashboardLayout.jsx";
import MentorProfileForm from "../components/MentorProfileForm";

function MentorDashboard() {
  return (
    <DashboardLayout title="Mentor Dashboard">
      <main className="mentor-dashboard">
        <header className="mentor-welcome">
          <div className="mentor-welcome-content">
            <span className="mentor-eyebrow">INNO BRIDGE ETHIOPIA</span>
            <h1>Welcome, Mentor!</h1>
            <p>
              Guide Ethiopian startups with your knowledge and experience. Track
              progress, share feedback, and help innovative ideas grow.
            </p>
          </div>

          <div className="mentor-welcome-icon" aria-hidden="true">
            ✦
          </div>
        </header>

        <MentorProfileForm />

        <section className="mentor-overview">
          <div className="mentor-overview-card">
            <div className="mentor-overview-icon">🚀</div>
            <div>
              <h3>Assigned Startups</h3>
              <p>View the startups under your guidance.</p>
            </div>
          </div>

          <div className="mentor-overview-card">
            <div className="mentor-overview-icon">📈</div>
            <div>
              <h3>Progress Tracking</h3>
              <p>Monitor milestones and development.</p>
            </div>
          </div>

          <div className="mentor-overview-card">
            <div className="mentor-overview-icon">💬</div>
            <div>
              <h3>Mentor Feedback</h3>
              <p>Share recommendations and updates.</p>
            </div>
          </div>
        </section>

        <section className="mentor-section">
          <div className="mentor-section-heading">
            <div>
              <h2>Your Assigned Startups</h2>
              <p>
                Review startup information and update their mentorship progress.
              </p>
            </div>
          </div>

          <AssignedStartups />
        </section>
      </main>
    </DashboardLayout>
  );
}

export default MentorDashboard;
