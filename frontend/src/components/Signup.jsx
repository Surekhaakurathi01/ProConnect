import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { useAuth, getDashboardPath } from "../contexts/AuthContext";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const createdUser = await signup(formData);
      navigate(getDashboardPath(createdUser.role));
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="pc-auth-page">
        <div className="pc-auth-card">
          <div className="pc-auth-header">
            <h1>Create your account</h1>
            <p>Join ProConnect as a client, professional, or team member</p>
          </div>

          <form className="pc-form-stack" onSubmit={handleSubmit}>
            <div className="pc-field">
              <label className="pc-label" htmlFor="signup-role">I am joining as</label>
              <select
                id="signup-role"
                className="pc-select"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="user">User (hire professionals)</option>
                <option value="professional">Professional (offer services)</option>
                <option value="admin">Admin</option>
                <option value="customer-support">Customer Support</option>
              </select>
            </div>

            <div className="pc-field">
              <label className="pc-label" htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                className="pc-input"
                type="text"
                name="name"
                placeholder="Jane Doe"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="pc-field">
              <label className="pc-label" htmlFor="signup-email">Email Address</label>
              <input
                id="signup-email"
                className="pc-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="pc-field">
              <label className="pc-label" htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                className="pc-input"
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            {error && <div className="pc-alert pc-alert-error">{error}</div>}

            <button type="submit" className="pc-btn pc-btn-primary pc-btn-full" disabled={submitting}>
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="pc-auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Signup;
