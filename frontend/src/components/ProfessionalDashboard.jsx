import React, { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaStar } from "react-icons/fa";
import Navbar from "./Navbar";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const STATUS_BADGE = {
  Pending: "pc-badge-amber",
  Confirmed: "pc-badge-blue",
  Completed: "pc-badge-green",
  Cancelled: "pc-badge-red",
};

const ProfessionalDashboard = () => {
  const { user, professionalProfile } = useAuth();

  const [profile, setProfile] = useState(professionalProfile);
  const [bookings, setBookings] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [newItem, setNewItem] = useState({ title: "", description: "", image: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meData, bookData] = await Promise.all([
          api.get("/auth/me"),
          api.get("/bookings"),
        ]);
        if (!active) return;
        const pro = meData.professional;
        setProfile(pro);
        setBookings(bookData.bookings || []);
        if (pro?.id) {
          const portData = await api.get(`/portfolio?professionalId=${pro.id}`);
          if (active) setPortfolio(portData.portfolio || []);
        }
      } catch (err) {
        console.error("Failed to load professional dashboard:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const data = await api.patch(`/bookings/${id}/status`, { status });
      setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    } catch (err) {
      alert(err.message || "Could not update booking status.");
    }
  };

  const handleAddPortfolio = async (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    try {
      const data = await api.post("/portfolio", {
        ...newItem,
        professional_id: profile?.id,
      });
      setPortfolio((prev) => [data.item, ...prev]);
      setNewItem({ title: "", description: "", image: "" });
    } catch (err) {
      alert(err.message || "Could not add portfolio item.");
    }
  };

  const handleDeletePortfolio = async (id) => {
    try {
      await api.delete(`/portfolio/${id}`);
      setPortfolio((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message || "Could not delete portfolio item.");
    }
  };

  const displayName = profile?.name || user?.name || "Professional";
  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main className="pc-container" style={{ flex: 1, paddingTop: "36px", paddingBottom: "64px" }}>
        {loading ? (
          <div className="pc-empty">Loading professional dashboard...</div>
        ) : (
          <>
            {/* Profile Banner */}
            <section className="pc-card" style={{ padding: "28px", marginBottom: "28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                {profile?.image && (
                  <img
                    src={profile.image}
                    alt={displayName}
                    style={{ width: "84px", height: "84px", borderRadius: "20px", objectFit: "cover", border: "1px solid var(--pc-border)" }}
                  />
                )}
                <div>
                  <span className="pc-badge pc-badge-blue" style={{ marginBottom: "6px" }}>
                    {profile?.profession || "Service Provider"}
                  </span>
                  <h1 style={{ fontSize: "1.75rem", marginBottom: "4px" }}>{displayName}</h1>
                  <p style={{ margin: 0, color: "var(--pc-text-secondary)", fontSize: "0.9rem" }}>
                    {profile?.qualification} · {profile?.experience} · {profile?.email || user?.email}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "18px", alignItems: "center" }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.78rem", color: "var(--pc-text-muted)" }}>Rate</div>
                  <div style={{ fontFamily: "var(--pc-font-display)", fontSize: "1.25rem", fontWeight: 800, color: "var(--pc-primary)" }}>
                    {profile?.price || "—"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.78rem", color: "var(--pc-text-muted)" }}>Rating</div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 700, fontSize: "1.1rem" }}>
                    <FaStar color="#f59e0b" size={15} /> {profile?.rating || "4.8"}
                  </div>
                </div>
              </div>
            </section>

            {/* KPIs */}
            <div className="pc-kpi-grid" style={{ marginBottom: "36px" }}>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Total Bookings</span><span className="pc-kpi-value">{bookings.length}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Pending Approval</span><span className="pc-kpi-value" style={{ color: "var(--pc-warning)" }}>{pendingCount}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Completed Jobs</span><span className="pc-kpi-value" style={{ color: "var(--pc-success)" }}>{completedCount}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Portfolio Items</span><span className="pc-kpi-value">{portfolio.length}</span></div>
            </div>

            {/* Bookings */}
            <section style={{ marginBottom: "44px" }}>
              <h2 style={{ fontSize: "1.3rem", marginBottom: "16px" }}>Client Bookings</h2>
              {bookings.length === 0 ? (
                <div className="pc-empty">No client bookings yet.</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
                  {bookings.map((b) => (
                    <article key={b.id} className="pc-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                        <div>
                          <h3 style={{ fontSize: "1.05rem" }}>{b.user_name}</h3>
                          <span style={{ fontSize: "0.82rem", color: "var(--pc-text-muted)" }}>{b.user_email}</span>
                        </div>
                        <span className={`pc-badge ${STATUS_BADGE[b.status] || "pc-badge-slate"}`}>{b.status}</span>
                      </div>

                      <div className="pc-pro-details" style={{ paddingTop: "10px" }}>
                        <div className="pc-pro-detail-row"><span>Schedule</span><strong>{b.date} · {b.time}</strong></div>
                        <div className="pc-pro-detail-row"><span>Payment</span><strong>{b.payment_method} ({b.payment_status})</strong></div>
                        <div className="pc-pro-detail-row"><span>Notes</span><strong>{b.notes || "—"}</strong></div>
                      </div>

                      <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                        {b.status === "Pending" && (
                          <button type="button" className="pc-btn pc-btn-primary pc-btn-sm" onClick={() => handleStatusChange(b.id, "Confirmed")}>
                            Confirm
                          </button>
                        )}
                        {b.status !== "Completed" && b.status !== "Cancelled" && (
                          <button type="button" className="pc-btn pc-btn-secondary pc-btn-sm" onClick={() => handleStatusChange(b.id, "Completed")}>
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Portfolio */}
            <section>
              <h2 style={{ fontSize: "1.3rem", marginBottom: "16px" }}>Portfolio</h2>

              {profile && (
                <form onSubmit={handleAddPortfolio} className="pc-card" style={{ padding: "20px", marginBottom: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", alignItems: "end" }}>
                  <div className="pc-field">
                    <label className="pc-label">Project Title</label>
                    <input className="pc-input" placeholder="E-commerce Redesign" value={newItem.title} onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))} required />
                  </div>
                  <div className="pc-field">
                    <label className="pc-label">Description</label>
                    <input className="pc-input" placeholder="Short summary" value={newItem.description} onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))} />
                  </div>
                  <div className="pc-field">
                    <label className="pc-label">Image URL (optional)</label>
                    <input className="pc-input" placeholder="https://..." value={newItem.image} onChange={(e) => setNewItem((p) => ({ ...p, image: e.target.value }))} />
                  </div>
                  <button type="submit" className="pc-btn pc-btn-primary" style={{ height: "42px" }}>
                    <FaPlus size={12} /> Add Project
                  </button>
                </form>
              )}

              {portfolio.length === 0 ? (
                <div className="pc-empty">Add your first project above to showcase your work.</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
                  {portfolio.map((item) => (
                    <article key={item.id} className="pc-card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                      <img src={item.image} alt={item.title} style={{ width: "100%", height: "176px", objectFit: "cover" }} />
                      <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
                        <h3 style={{ fontSize: "1.05rem" }}>{item.title}</h3>
                        <p style={{ margin: 0, color: "var(--pc-text-secondary)", fontSize: "0.88rem", flex: 1 }}>{item.description}</p>
                        <button type="button" className="pc-btn pc-btn-danger pc-btn-sm" style={{ alignSelf: "flex-start", marginTop: "6px" }} onClick={() => handleDeletePortfolio(item.id)}>
                          <FaTrash size={11} /> Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default ProfessionalDashboard;
