import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/api/admin/investors/";

function AllInvestors() {
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInvestors() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(API, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not load investors.");
        }

        setInvestors(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadInvestors();
  }, []);

  if (loading) return <p>Loading investors...</p>;

  if (error) return <p role="alert">{error}</p>;

  return (
    <section className="admin-registered-section" id="investors">
      <h2>Registered Investors</h2>

      <p>Total registered investors: {investors.length}</p>

      {investors.length === 0 ? (
        <p>No investors registered yet.</p>
      ) : (
        <div className="admin-registered-grid">
          {investors.map((investor) => (
            <article className="admin-registered-card" key={investor.id}>
              <h3>{investor.username}</h3>

              <p>
                <strong>Email:</strong> {investor.email}
              </p>

              <p>
                <strong>Full name:</strong>{" "}
                {[investor.first_name, investor.last_name]
                  .filter(Boolean)
                  .join(" ") || "Not provided"}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AllInvestors;
