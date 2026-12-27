import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaStar } from "react-icons/fa";
import Navbar from "./Navbar";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const STATUS_BADGE = {
  Pending: "pc-badge-amber",
  Confirmed: "pc-badge-blue",
  Completed: "pc-badge-green",
  Cancelled: "pc-badge-red",
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [professionals, setProfessionals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [proRes, bookRes] = await Promise.all([
          api.get("/professionals"),
          api.get("/bookings"),
        ]);
        if (!active) return;
        setProfessionals(proRes.professionals || []);
        setBookings(bookRes.bookings || []);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const filteredProfessionals = professionals.filter(
    (pro) =>
      pro.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pro.profession.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBooking = (pro) => {
    navigate(`/booking/${encodeURIComponent(pro.name)}`, { state: { professional: pro } });
  };

  const handleCancelBooking = async (id) => {
    try {
      const data = await api.patch(`/bookings/${id}/status`, { status: "Cancelled" });
      setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    } catch (err) {
      alert(err.message || "Could not cancel booking.");
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main className="pc-container" style={{ flex: 1, paddingTop: "36px", paddingBottom: "64px" }}>
        <div style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "1.9rem", marginBottom: "4px" }}>Welcome back, {user?.name || "User"}</h1>
            <p style={{ margin: 0, color: "var(--pc-text-secondary)" }}>Manage your appointments and discover trusted specialists.</p>
          </div>
          <button type="button" className="pc-btn pc-btn-secondary pc-btn-sm" onClick={() => navigate("/support")}>
            Contact Support
          </button>
        </div>

        {/* KPI summary */}
        <div className="pc-kpi-grid" style={{ marginBottom: "36px" }}>
          <div className="pc-kpi-card">
            <span className="pc-kpi-label">Total Bookings</span>
            <span className="pc-kpi-value">{bookings.length}</span>
          </div>
          <div className="pc-kpi-card">
            <span className="pc-kpi-label">Pending</span>
            <span className="pc-kpi-value" style={{ color: "var(--pc-warning)" }}>{pendingCount}</span>
          </div>
          <div className="pc-kpi-card">
            <span className="pc-kpi-label">Confirmed</span>
            <span className="pc-kpi-value" style={{ color: "var(--pc-primary)" }}>{confirmedCount}</span>
          </div>
          <div className="pc-kpi-card">
            <span className="pc-kpi-label">Completed</span>
            <span className="pc-kpi-value" style={{ color: "var(--pc-success)" }}>{completedCount}</span>
          </div>
        </div>

        {/* My Bookings */}
        <section style={{ marginBottom: "44px" }}>
          <h2 style={{ fontSize: "1.3rem", marginBottom: "16px" }}>My Bookings</h2>
          {bookings.length === 0 ? (
            <div className="pc-empty">You have no bookings yet. Pick a professional below to get started.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "16px" }}>
              {bookings.map((b) => (
                <article key={b.id} className="pc-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <h3 style={{ fontSize: "1.05rem" }}>{b.professional_name}</h3>
                    <span className={`pc-badge ${STATUS_BADGE[b.status] || "pc-badge-slate"}`}>{b.status}</span>
                  </div>
                  <div className="pc-pro-details" style={{ paddingTop: "10px" }}>
                    <div className="pc-pro-detail-row"><span>Schedule</span><strong>{b.date} · {b.time}</strong></div>
                    <div className="pc-pro-detail-row"><span>Payment</span><strong>{b.payment_method}</strong></div>
                    <div className="pc-pro-detail-row"><span>Payment Status</span><strong>{b.payment_status}</strong></div>
                  </div>
                  {b.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
                      className="pc-btn pc-btn-danger pc-btn-sm"
                      style={{ marginTop: "4px", alignSelf: "flex-start" }}
                    >
                      Cancel Booking
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Browse Professionals */}
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "1.3rem" }}>Book a Professional</h2>
            <div style={{ position: "relative", minWidth: "260px", flex: "0 1 340px" }}>
              <FaSearch size={13} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
              <input
                type="text"
                className="pc-input"
                placeholder="Filter by name or profession..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: "34px" }}
              />
            </div>
          </div>

          {loading ? (
            <div className="pc-empty">Loading professionals...</div>
          ) : filteredProfessionals.length > 0 ? (
            <div className="pc-pro-grid">
              {filteredProfessionals.map((pro) => (
                <article className="pc-pro-card" key={pro.id}>
                  <div className="pc-pro-card-top">
                    <img src={pro.image} alt={pro.name} className="pc-pro-avatar" />
                    <div className="pc-pro-meta">
                      <h3>{pro.name}</h3>
                      <div className="pc-pro-role">{pro.profession}</div>
                    </div>
                  </div>
                  <div className="pc-pro-details">
                    <div className="pc-pro-detail-row"><span>Qualification</span><strong>{pro.qualification}</strong></div>
                    <div className="pc-pro-detail-row"><span>Experience</span><strong>{pro.experience}</strong></div>
                    <div className="pc-pro-detail-row">
                      <span>Rating</span>
                      <strong style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <FaStar color="#f59e0b" size={12} /> {pro.rating}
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
            <div className="pc-empty">No professionals found for “{searchTerm}”.</div>
          )}
        </section>
      </main>
    </div>
  );
};

export default UserDashboard;
