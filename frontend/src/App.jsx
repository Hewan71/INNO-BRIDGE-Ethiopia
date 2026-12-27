import { useEffect } from "react";

import Home from "./pages/home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import MentorDashboard from "./pages/MentorDashboard.jsx";
import StartupDashboard from "./pages/StartupDashboard.jsx";
import InvestorDashboard from "./pages/InvestorDashboard.jsx";

function App() {
  const path = window.location.pathname;
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").toLowerCase();

  // Public pages do not require login.
  if (path === "/") {
    return <Home />;
  }

  if (path === "/login") {
    return <Login />;
  }

  if (path === "/register") {
    return <Register />;
  }

  // Redirect visitors who try to open a protected page without login.
  if (!token) {
    return <RedirectToLogin />;
  }

  // Show the dashboard that matches the logged-in user's role.
  switch (path) {
    case "/admin":
      return role === "admin" ? <AdminDashboard /> : <WrongRole />;

    case "/mentor":
      return role === "mentor" ? <MentorDashboard /> : <WrongRole />;

    case "/startup":
      return role === "startup" ? <StartupDashboard /> : <WrongRole />;

    case "/investor":
      return role === "investor" ? <InvestorDashboard /> : <WrongRole />;

    default:
      return <Home />;
  }
}

function RedirectToLogin() {
  useEffect(() => {
    window.location.replace("/login");
  }, []);

  return <p style={{ padding: "30px" }}>Redirecting to login...</p>;
}

function WrongRole() {
  return (
    <div style={{ padding: "30px" }}>
      <h2>Access denied</h2>
      <p>Your account role does not match this dashboard.</p>
      <button
        onClick={() => {
          localStorage.clear();
          window.location.replace("/login");
        }}
      >
        Log out
      </button>
    </div>
  );
}

export default App;
