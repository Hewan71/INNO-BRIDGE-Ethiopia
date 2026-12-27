import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/startups/profiles/";

function AllStartups() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStartups() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not load startups.");
        }

        setStartups(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadStartups();
  }, []);

  if (loading) return <p>Loading registered startups...</p>;

  if (error) return <p role="alert">{error}</p>;

  return (
    <section className="dashboard-section" id="startups">
      <h2>Registered Startups</h2>
      <p>Total registered startups: {startups.length}</p>

      {startups.length === 0 ? (
        <p>No startups registered yet.</p>
      ) : (
        <div className="startup-grid">
          {startups.map((startup) => (
            <article className="startup-card" key={startup.id}>
              <h3>{startup.startup_name}</h3>
              <p>
                <strong>Founder:</strong>{" "}
                {startup.founder_name || "Not provided"}
              </p>
              <p>
                <strong>Industry:</strong> {startup.industry || "Not provided"}
              </p>
              <p>
                <strong>Location:</strong> {startup.location || "Not provided"}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AllStartups;
