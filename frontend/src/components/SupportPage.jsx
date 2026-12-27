import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import Navbar from "./Navbar";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const SupportPage = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    user_name: user?.name || "",
    user_email: user?.email || "",
    issue: "",
  });
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.post("/tickets", formData);
      setSubmittedTicket(data.ticket);
      setFormData({ user_name: user?.name || "", user_email: user?.email || "", issue: "" });
    } catch (err) {
      setError(err.message || "Failed to submit support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="pc-auth-page">
        <div className="pc-auth-card wide">
          <div className="pc-auth-header">
            <h1>Help & Support</h1>
            <p>Having trouble with an account, payment, or booking? Our team is here to help.</p>
          </div>

          {submittedTicket ? (
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", padding: "12px 0" }}>
              <FaCheckCircle size={44} color="#059669" />
              <h3>Ticket #{submittedTicket.id} submitted</h3>
              <p style={{ margin: 0, color: "var(--pc-text-secondary)", fontSize: "0.94rem" }}>
                Our Customer Support team received your request and will resolve it shortly.
              </p>
              <button type="button" className="pc-btn pc-btn-primary" onClick={() => setSubmittedTicket(null)}>
                Submit Another Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="pc-form-stack">
              <div className="pc-form-grid-2">
                <div className="pc-field">
                  <label className="pc-label" htmlFor="sup-name">Your Name</label>
                  <input
                    id="sup-name"
                    className="pc-input"
                    type="text"
                    name="user_name"
                    placeholder="Full Name"
                    value={formData.user_name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="pc-field">
                  <label className="pc-label" htmlFor="sup-email">Email Address</label>
                  <input
                    id="sup-email"
                    className="pc-input"
                    type="email"
                    name="user_email"
                    placeholder="you@example.com"
                    value={formData.user_email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="pc-field">
                <label className="pc-label" htmlFor="sup-issue">Describe your issue</label>
                <textarea
                  id="sup-issue"
                  className="pc-textarea"
                  name="issue"
                  placeholder="Share details so we can help resolve this quickly..."
                  value={formData.issue}
                  onChange={handleChange}
                  required
                />
              </div>

              {error && <div className="pc-alert pc-alert-error">{error}</div>}

              <button type="submit" className="pc-btn pc-btn-primary pc-btn-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Support Ticket"}
              </button>
            </form>
          )}

          <p className="pc-auth-footer">
            Need faster answers? Try the AI Assistant on the <Link to="/">Home page</Link>.
          </p>
        </div>
      </div>
    </>
  );
};

export default SupportPage;
