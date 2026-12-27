import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaHome, FaUserTie, FaUsers, FaCalendarCheck, FaBell, FaTrash, FaSignOutAlt, FaPlus } from "react-icons/fa";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

const STATUS_BADGE = {
  Pending: "pc-badge-amber",
  Confirmed: "pc-badge-blue",
  Completed: "pc-badge-green",
  Cancelled: "pc-badge-red",
};

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [professionals, setProfessionals] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newPro, setNewPro] = useState({ name: "", profession: "", qualification: "", experience: "", price: "₹1000/session" });

  const [showNotifications, setShowNotifications] = useState(false);
  const [activePage, setActivePage] = useState("home");

  const loadAll = async () => {
    try {
      const [statsRes, proRes, userRes, bookRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/professionals"),
        api.get("/users"),
        api.get("/bookings"),
      ]);
      setStats(statsRes.stats);
      setProfessionals(proRes.professionals || []);
      setUsers(userRes.users || []);
      setBookings(bookRes.bookings || []);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleProChange = (e) => {
    const { name, value } = e.target;
    setNewPro((prev) => ({ ...prev, [name]: value }));
  };

  const addProfessional = async (e) => {
    e.preventDefault();
    if (!newPro.name.trim() || !newPro.profession.trim()) return;
    try {
      const data = await api.post("/professionals", newPro);
      setProfessionals((prev) => [...prev, data.professional]);
      setNewPro({ name: "", profession: "", qualification: "", experience: "", price: "₹1000/session" });
      setStats((s) => (s ? { ...s, totalProfessionals: s.totalProfessionals + 1 } : s));
    } catch (err) {
      alert(err.message || "Could not add professional.");
    }
  };

  const removeProfessional = async (id) => {
    try {
      await api.delete(`/professionals/${id}`);
      setProfessionals((prev) => prev.filter((pro) => pro.id !== id));
      setStats((s) => (s ? { ...s, totalProfessionals: Math.max(0, s.totalProfessionals - 1) } : s));
    } catch (err) {
      alert(err.message || "Could not remove professional.");
    }
  };

  const removeUser = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setStats((s) => (s ? { ...s, totalUsers: Math.max(0, s.totalUsers - 1) } : s));
    } catch (err) {
      alert(err.message || "Could not remove user.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { key: "home", label: "Overview", icon: <FaHome /> },
    { key: "professionals", label: "Professionals", icon: <FaUserTie /> },
    { key: "users", label: "Users", icon: <FaUsers /> },
    { key: "bookings", label: "Bookings", icon: <FaCalendarCheck /> },
  ];

  const renderContent = () => {
    switch (activePage) {
      case "home":
        return (
          <>
            <div className="pc-kpi-grid" style={{ marginBottom: "24px" }}>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Registered Users</span><span className="pc-kpi-value">{stats?.totalUsers ?? users.length}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Professionals</span><span className="pc-kpi-value" style={{ color: "var(--pc-primary)" }}>{stats?.totalProfessionals ?? professionals.length}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Total Bookings</span><span className="pc-kpi-value">{stats?.totalBookings ?? bookings.length}</span></div>
              <div className="pc-kpi-card"><span className="pc-kpi-label">Open Support Tickets</span><span className="pc-kpi-value" style={{ color: "var(--pc-warning)" }}>{stats?.openTickets ?? 0}</span></div>
            </div>

            <div className="pc-card" style={{ padding: "24px" }}>
              <h2 style={{ fontSize: "1.15rem", marginBottom: "16px" }}>Recent Bookings</h2>
              <div style={{ overflowX: "auto" }}>
                <table className="pc-admin-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Professional</th>
                      <th>Schedule</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.slice(0, 6).map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.user_name}</strong></td>
                        <td>{b.professional_name}</td>
                        <td>{b.date} · {b.time}</td>
                        <td>{b.payment_method}</td>
                        <td><span className={`pc-badge ${STATUS_BADGE[b.status] || "pc-badge-slate"}`}>{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );

      case "professionals":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <form onSubmit={addProfessional} className="pc-card" style={{ padding: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", alignItems: "end" }}>
              <div className="pc-field"><label className="pc-label">Name</label><input className="pc-input" placeholder="Full Name" name="name" value={newPro.name} onChange={handleProChange} required /></div>
              <div className="pc-field"><label className="pc-label">Profession</label><input className="pc-input" placeholder="e.g. Designer" name="profession" value={newPro.profession} onChange={handleProChange} required /></div>
              <div className="pc-field"><label className="pc-label">Qualification</label><input className="pc-input" placeholder="B.Tech / BFA" name="qualification" value={newPro.qualification} onChange={handleProChange} /></div>
              <div className="pc-field"><label className="pc-label">Experience</label><input className="pc-input" placeholder="3 years" name="experience" value={newPro.experience} onChange={handleProChange} /></div>
              <div className="pc-field"><label className="pc-label">Price</label><input className="pc-input" placeholder="₹1000/hr" name="price" value={newPro.price} onChange={handleProChange} /></div>
              <button type="submit" className="pc-btn pc-btn-primary" style={{ height: "42px" }}><FaPlus size={12} /> Add Pro</button>
            </form>

            <div className="pc-card" style={{ padding: "24px", overflowX: "auto" }}>
              <table className="pc-admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Profession</th>
                    <th>Qualification</th>
                    <th>Experience</th>
                    <th>Price</th>
                    <th style={{ textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {professionals.map((pro) => (
                    <tr key={pro.id}>
                      <td><strong>{pro.name}</strong></td>
                      <td><span className="pc-badge pc-badge-blue">{pro.profession}</span></td>
                      <td>{pro.qualification}</td>
                      <td>{pro.experience}</td>
                      <td><strong>{pro.price}</strong></td>
                      <td style={{ textAlign: "right" }}>
                        <button type="button" className="pc-btn pc-btn-danger pc-btn-sm" onClick={() => removeProfessional(pro.id)}>
                          <FaTrash size={11} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case "users":
        return (
          <div className="pc-card" style={{ padding: "24px", overflowX: "auto" }}>
            <table className="pc-admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className="pc-badge pc-badge-slate">{u.role}</span></td>
                    <td style={{ textAlign: "right" }}>
                      <button type="button" className="pc-btn pc-btn-danger pc-btn-sm" onClick={() => removeUser(u.id)}>
                        <FaTrash size={11} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "bookings":
        return (
          <div className="pc-card" style={{ padding: "24px", overflowX: "auto" }}>
            <table className="pc-admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Client</th>
                  <th>Professional</th>
                  <th>Schedule</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td><strong>{b.user_name}</strong></td>
                    <td>{b.professional_name}</td>
                    <td>{b.date} · {b.time}</td>
                    <td>{b.payment_method} ({b.payment_status})</td>
                    <td><span className={`pc-badge ${STATUS_BADGE[b.status] || "pc-badge-slate"}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="pc-admin-shell">
      <style>{`
        .pc-admin-shell { display: flex; min-height: 100vh; background: var(--pc-bg); }
        .pc-admin-sidebar {
          width: 248px; background: #0f172a; color: #e2e8f0; display: flex; flex-direction: column;
          padding: 24px 16px; flex-shrink: 0;
        }
        .pc-admin-brand {
          display: flex; align-items: center; gap: 10px; padding: 4px 8px 28px;
          font-family: var(--pc-font-display); font-size: 1.2rem; font-weight: 800; color: #ffffff;
        }
        .pc-admin-nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .pc-admin-nav-item {
          display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 10px;
          background: transparent; border: none; color: #94a3b8; font-size: 0.92rem; font-weight: 500;
          cursor: pointer; text-align: left; width: 100%; transition: all 0.16s ease;
        }
        .pc-admin-nav-item:hover { background: rgba(255,255,255,0.06); color: #ffffff; }
        .pc-admin-nav-item.active { background: #2563eb; color: #ffffff; font-weight: 600; }
        .pc-admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .pc-admin-topbar {
          height: 68px; background: #ffffff; border-bottom: 1px solid var(--pc-border);
          padding: 0 28px; display: flex; align-items: center; justify-content: space-between;
        }
        .pc-admin-body { padding: 28px; max-width: 1200px; width: 100%; }
        .pc-admin-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
        .pc-admin-table th {
          text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--pc-border);
          color: var(--pc-text-muted); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em;
        }
        .pc-admin-table td { padding: 14px 12px; border-bottom: 1px solid var(--pc-border); color: var(--pc-text-secondary); }
        .pc-admin-table tr:last-child td { border-bottom: none; }
        .pc-notif-panel {
          position: absolute; top: 44px; right: 0; width: 290px; background: #ffffff;
          border: 1px solid var(--pc-border); border-radius: 12px; box-shadow: var(--pc-shadow-lg); z-index: 20; overflow: hidden;
        }
        @media (max-width: 820px) {
          .pc-admin-shell { flex-direction: column; }
          .pc-admin-sidebar { width: 100%; padding: 14px; }
          .pc-admin-brand { padding: 0 0 12px; }
          .pc-admin-nav { flex-direction: row; overflow-x: auto; }
          .pc-admin-nav-item { width: auto; white-space: nowrap; }
          .pc-admin-body { padding: 18px; }
        }
      `}</style>

      <aside className="pc-admin-sidebar">
        <Link to="/" className="pc-admin-brand">
          <span className="pc-brand-mark">PC</span>
          <span>Admin Console</span>
        </Link>

        <nav className="pc-admin-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`pc-admin-nav-item ${activePage === item.key ? "active" : ""}`}
              onClick={() => setActivePage(item.key)}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <button type="button" className="pc-admin-nav-item" onClick={handleLogout} style={{ marginTop: "12px" }}>
          <FaSignOutAlt /> Log out
        </button>
      </aside>

      <div className="pc-admin-main">
        <header className="pc-admin-topbar">
          <div>
            <h1 style={{ fontSize: "1.25rem" }}>
              {navItems.find((i) => i.key === activePage)?.label || "Dashboard"}
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px", position: "relative" }}>
            <button
              type="button"
              className="pc-btn pc-btn-secondary pc-btn-sm"
              onClick={() => setShowNotifications((s) => !s)}
              style={{ position: "relative" }}
            >
              <FaBell />
              {bookings.length > 0 && (
                <span className="pc-badge pc-badge-red" style={{ padding: "1px 6px", fontSize: "0.7rem" }}>
                  {bookings.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="pc-notif-panel">
                <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--pc-border)", fontWeight: 700, fontSize: "0.86rem" }}>
                  Recent Activity
                </div>
                {bookings.slice(0, 5).map((b) => (
                  <div key={b.id} style={{ padding: "10px 14px", borderBottom: "1px solid var(--pc-border)", fontSize: "0.83rem", color: "var(--pc-text-secondary)" }}>
                    <strong>{b.user_name}</strong> booked {b.professional_name} ({b.date})
                  </div>
                ))}
              </div>
            )}

            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--pc-text-secondary)" }}>
              {user?.name || "Admin"}
            </span>
          </div>
        </header>

        <main className="pc-admin-body">{renderContent()}</main>
      </div>
    </div>
  );
};

export default AdminDashboard;
