import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const Registration = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profession: "",
    qualification: "",
    experience: "",
    price: "₹1000/session",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.post("/professionals/register", formData);
      setSession(data.token, data.user, data.professional);
      navigate("/professional-dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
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
            <h1>Join as a Professional</h1>
            <p>Create your verified provider profile and start receiving bookings</p>
          </div>

          <form className="pc-form-stack" onSubmit={handleSubmit}>
            <div className="pc-form-grid-2">
              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-name">Full Name</label>
                <input id="reg-name" className="pc-input" type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
              </div>

              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-email">Email Address</label>
                <input id="reg-email" className="pc-input" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="pc-form-grid-2">
              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-profession">Profession</label>
                <select id="reg-profession" className="pc-select" name="profession" value={formData.profession} onChange={handleChange} required>
                  <option value="">Select Profession</option>
                  <option value="Web Developer">Web Developer</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Tutor">Tutor</option>
                  <option value="Graphic Designer">Graphic Designer</option>
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Photographer">Photographer</option>
                  <option value="Fitness Trainer">Fitness Trainer</option>
                </select>
              </div>

              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-qual">Qualification</label>
                <input id="reg-qual" className="pc-input" type="text" name="qualification" placeholder="e.g. B.Tech, Certified" value={formData.qualification} onChange={handleChange} required />
              </div>
            </div>

            <div className="pc-form-grid-2">
              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-exp">Years of Experience</label>
                <input id="reg-exp" className="pc-input" type="number" name="experience" placeholder="3" value={formData.experience} onChange={handleChange} required min="0" />
              </div>

              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-price">Rate / Price</label>
                <input id="reg-price" className="pc-input" type="text" name="price" placeholder="₹1500/hr" value={formData.price} onChange={handleChange} />
              </div>
            </div>

            <div className="pc-form-grid-2">
              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-phone">Phone (optional)</label>
                <input id="reg-phone" className="pc-input" type="tel" name="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} />
              </div>

              <div className="pc-field">
                <label className="pc-label" htmlFor="reg-password">Create Password</label>
                <input id="reg-password" className="pc-input" type="password" name="password" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} minLength={6} required />
              </div>
            </div>

            {error && <div className="pc-alert pc-alert-error">{error}</div>}

            <button type="submit" className="pc-btn pc-btn-primary pc-btn-full" disabled={submitting}>
              {submitting ? "Creating Profile..." : "Register as Professional"}
            </button>
          </form>

          <p className="pc-auth-footer">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Registration;
