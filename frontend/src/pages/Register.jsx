import { useState } from "react";

const API = "http://127.0.0.1:8000/api/register/";

const initialForm = {
  first_name: "",
  last_name: "",
  username: "",
  email: "",
  password: "",
  role: "startup",
};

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

export default function Register() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    const registrationData = {
      ...form,
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
    };

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Registration failed."));
      }

      setSuccess("Account created successfully! You can now log in.");
      setForm({ ...initialForm });
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page register-page">
      <div className="login-container register-container">
        <div className="login-welcome register-welcome">
          <a href="/" className="login-brand">
            INNO <span>BRIDGE</span>
          </a>

          <div>
            <span className="login-label">JOIN OUR COMMUNITY</span>

            <h1>Be Part of Ethiopia's Innovation Journey.</h1>

            <p>
              Create your account and connect with startups, investors, and
              mentors. Discover opportunities and help shape the future of
              innovation.
            </p>
          </div>

          <div className="login-bottom-text">
            Empowering Ethiopia's innovation ecosystem.
          </div>
        </div>

        <div className="login-form-section register-form-section">
          <div className="login-form-content register-form-content">
            <span className="login-form-label">GET STARTED</span>

            <h2>Create your account</h2>

            <p className="login-description">
              Join INNO BRIDGE and become part of our community.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="register-first-name">First name</label>
              <input
                id="register-first-name"
                name="first_name"
                type="text"
                value={form.first_name}
                onChange={handleChange}
                placeholder="Enter your first name"
                autoComplete="given-name"
                required
              />

              <label htmlFor="register-last-name">Last name</label>
              <input
                id="register-last-name"
                name="last_name"
                type="text"
                value={form.last_name}
                onChange={handleChange}
                placeholder="Enter your last name"
                autoComplete="family-name"
                required
              />

              <label htmlFor="register-username">Username</label>
              <input
                id="register-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                required
                maxLength={150}
              />

              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
              />

              <label htmlFor="register-role">I want to join as</label>
              <select
                id="register-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                required
              >
                <option value="startup">Startup</option>
                <option value="investor">Investor</option>
                <option value="mentor">Mentor</option>
              </select>

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <div className="register-success" role="status">
                  {success}
                  <p>
                    <a href="/login">Go to Login</a>
                  </p>
                </div>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="login-register-text">
              Already have an account? <a href="/login">Log in</a>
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
