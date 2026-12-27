import { useState } from "react";

const API = "http://127.0.0.1:8000/api/login/";

function getErrorMessage(data, fallback) {
  const error = data?.detail || data?.error || data;

  if (typeof error === "string") return error;
  if (Array.isArray(error)) return error.join(" ");

  if (error && typeof error === "object") {
    return Object.entries(error)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(" ")
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(" ");
  }

  return fallback;
}

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(getErrorMessage(data, "Login failed."));
        return;
      }

      if (!data.token || !data.role || !data.user_id) {
        setMessage("Login response is missing required information.");
        return;
      }

      const userRole = String(data.role).toLowerCase();

      const dashboardRoutes = {
        admin: "/admin",
        startup: "/startup",
        investor: "/investor",
        mentor: "/mentor",
      };

      const destination = dashboardRoutes[userRole];

      if (!destination) {
        setMessage("Your account role is not recognized.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username || username.trim());
      localStorage.setItem("role", userRole);
      localStorage.setItem("userId", String(data.user_id));
      localStorage.setItem("email", data.email || "");

      window.location.replace(destination);
    } catch {
      setMessage(
        "Cannot connect to Django. Check that your backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-welcome">
          <a href="/" className="login-brand">
            INNO <span>BRIDGE</span>
          </a>

          <div>
            <span className="login-label">WELCOME BACK</span>

            <h1>Connecting Ethiopian Innovation with Opportunity.</h1>

            <p>
              Sign in to connect with startups, discover investment
              opportunities, and support business growth.
            </p>
          </div>

          <div className="login-bottom-text">
            Empowering Ethiopia's innovation ecosystem.
          </div>
        </div>

        <div className="login-form-section">
          <div className="login-form-content">
            <span className="login-form-label">YOUR ACCOUNT</span>

            <h2>Sign in to INNO BRIDGE</h2>

            <p className="login-description">
              Enter your account details to continue.
            </p>

            <form onSubmit={handleLogin}>
              <label htmlFor="username">Username</label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
                required
              />

              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              {message && (
                <p className="login-error" role="alert">
                  {message}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="login-register-text">
              Don't have an account? <a href="/register">Create an account</a>
            </p>

            <a href="/" className="login-home-link">
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
