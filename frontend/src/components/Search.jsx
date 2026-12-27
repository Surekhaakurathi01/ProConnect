import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaSearch, FaStar } from "react-icons/fa";
import Navbar from "./Navbar";
import { api } from "../api/client";

const CATEGORIES = ["All", "Web Developer", "Electrician", "Graphic Designer", "Math Tutor", "Plumber", "Photographer", "Content Writer"];

const SearchServicesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const trimmed = query.trim();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const endpoint = trimmed ? `/professionals?q=${encodeURIComponent(trimmed)}` : "/professionals";
        const data = await api.get(endpoint);
        if (!cancelled) setProfessionals(data.professionals || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to search professionals.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const applyQuery = (value) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleBooking = (pro) => {
    navigate(`/booking/${encodeURIComponent(pro.name)}`, {
      state: { professional: pro },
    });
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <section
        style={{
          background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          borderBottom: "1px solid var(--pc-border)",
          padding: "48px 24px 36px",
        }}
      >
        <div style={{ maxWidth: "820px", margin: "0 auto", textAlign: "center" }}>
          <h1 style={{ fontSize: "clamp(1.9rem, 4vw, 2.5rem)", marginBottom: "10px" }}>
            Find the right expert
          </h1>
          <p style={{ margin: "0 0 24px", color: "var(--pc-text-secondary)" }}>
            Search by service category, skill, qualification, or professional name.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              background: "#fff",
              border: "1px solid var(--pc-border-strong)",
              borderRadius: "14px",
              padding: "6px 6px 6px 16px",
              boxShadow: "var(--pc-shadow-sm)",
              maxWidth: "600px",
              margin: "0 auto 20px",
            }}
          >
            <FaSearch color="#64748b" />
            <input
              type="text"
              placeholder="Try Web Developer, Plumber, Priya..."
              value={query}
              onChange={(e) => applyQuery(e.target.value)}
              style={{ flex: 1, border: "none", outline: "none", fontSize: "0.95rem", padding: "8px 4px", minWidth: 0 }}
            />
            {query && (
              <button type="button" className="pc-btn pc-btn-ghost pc-btn-sm" onClick={() => applyQuery("")}>
                Clear
              </button>
            )}
          </div>

          <div className="pc-chips" style={{ justifyContent: "center" }}>
            {CATEGORIES.map((cat) => {
              const active = (cat === "All" && !query.trim()) || query.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  className={`pc-chip ${active ? "active" : ""}`}
                  onClick={() => applyQuery(cat === "All" ? "" : cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="pc-container" style={{ flex: 1, paddingTop: "36px", paddingBottom: "64px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
          <h2 style={{ fontSize: "1.25rem" }}>
            {query.trim() ? `Results for “${query.trim()}”` : "All Available Professionals"}
          </h2>
          {!loading && (
            <span style={{ fontSize: "0.88rem", color: "var(--pc-text-muted)" }}>
              {professionals.length} {professionals.length === 1 ? "professional" : "professionals"}
            </span>
          )}
        </div>

        {loading && <div className="pc-empty">Searching professionals...</div>}
        {error && <div className="pc-alert pc-alert-error">{error}</div>}

        {!loading && !error && (
          professionals.length > 0 ? (
            <div className="pc-pro-grid">
              {professionals.map((pro) => (
                <article className="pc-pro-card" key={pro.id}>
                  <div className="pc-pro-card-top">
                    <img src={pro.image} alt={pro.name} className="pc-pro-avatar" />
                    <div className="pc-pro-meta">
                      <h3>{pro.name}</h3>
                      <div className="pc-pro-role">{pro.profession}</div>
                    </div>
                  </div>

                  <div className="pc-pro-details">
                    <div className="pc-pro-detail-row">
                      <span>Qualification</span>
                      <strong>{pro.qualification}</strong>
                    </div>
                    <div className="pc-pro-detail-row">
                      <span>Experience</span>
                      <strong>{pro.experience}</strong>
                    </div>
                    <div className="pc-pro-detail-row">
                      <span>Rating</span>
                      <strong style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <FaStar color="#f59e0b" size={13} /> {pro.rating}
                      </strong>
                    </div>
                  </div>

                  <div className="pc-pro-card-footer">
                    <span className="pc-pro-price">{pro.price}</span>
                    <button type="button" className="pc-btn pc-btn-primary pc-btn-sm" onClick={() => handleBooking(pro)}>
                      Book Now
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="pc-empty">
              <p style={{ margin: "0 0 12px" }}>No professionals matched “{query}”.</p>
              <button type="button" className="pc-btn pc-btn-secondary pc-btn-sm" onClick={() => applyQuery("")}>
                View all professionals
              </button>
            </div>
          )
        )}
      </main>

      <footer className="pc-footer">
        <div className="pc-footer-inner">
          <span>© 2026 ProConnect. All rights reserved.</span>
          <div className="pc-footer-links">
            <Link to="/">Home</Link>
            <Link to="/professionals">Directory</Link>
            <Link to="/support">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SearchServicesPage;
