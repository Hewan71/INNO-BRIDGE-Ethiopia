import { useEffect, useState } from "react";

function AdminStats() {
  const [stats, setStats] = useState({
    total_startups: 0,
    pending_applications: 0,
    approved_applications: 0,
    rejected_applications: 0,
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/startups/admin-stats/")
      .then((response) => response.json())
      .then((data) => {
        setStats(data);
      })
      .catch((error) => {
        console.error("Error loading admin statistics:", error);
      });
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Startups */}
      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-gray-500">Total Startups</p>

        <h2 className="text-3xl font-bold">{stats.total_startups}</h2>
      </div>

      {/* Pending Applications */}
      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-gray-500">Pending Applications</p>

        <h2 className="text-3xl font-bold">{stats.pending_applications}</h2>
      </div>

      {/* Approved Applications */}
      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-gray-500">Approved Applications</p>

        <h2 className="text-3xl font-bold">{stats.approved_applications}</h2>
      </div>
    </div>
  );
}

export default AdminStats;
