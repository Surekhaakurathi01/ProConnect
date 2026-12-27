import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import Navbar from "./Navbar";
import { api } from "../api/client";

const CustomerSupportDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.get("/tickets");
        if (active) setTickets(data.tickets || []);
      } catch (err) {
        console.error("Failed to load tickets:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      const data = await api.patch(`/tickets/${id}/status`, { status });
      setTickets((prev) => prev.map((ticket) => (ticket.id === id ? data.ticket : ticket)));
    } catch (err) {
      alert(err.message || "Could not update ticket.");
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.issue.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" ? true : ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = tickets.filter((t) => t.status === "Pending").length;
  const resolvedCount = tickets.filter((t) => t.status === "Resolved").length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />

      <main className="pc-container" style={{ flex: 1, paddingTop: "36px", paddingBottom: "64px" }}>
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "1.9rem", marginBottom: "4px" }}>Customer Support Desk</h1>
          <p style={{ margin: 0, color: "var(--pc-text-secondary)" }}>Triage open tickets, resolve customer issues, and keep bookings running smoothly.</p>
        </div>

        <div className="pc-kpi-grid" style={{ marginBottom: "28px" }}>
          <div className="pc-kpi-card"><span className="pc-kpi-label">Total Tickets</span><span className="pc-kpi-value">{tickets.length}</span></div>
          <div className="pc-kpi-card"><span className="pc-kpi-label">Pending Review</span><span className="pc-kpi-value" style={{ color: "var(--pc-warning)" }}>{pendingCount}</span></div>
          <div className="pc-kpi-card"><span className="pc-kpi-label">Resolved</span><span className="pc-kpi-value" style={{ color: "var(--pc-success)" }}>{resolvedCount}</span></div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "22px" }}>
          <div style={{ position: "relative", minWidth: "240px", flex: "1 1 300px", maxWidth: "420px" }}>
            <FaSearch size={13} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              type="text"
              className="pc-input"
              placeholder="Search by customer or issue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: "34px" }}
            />
          </div>

          <div className="pc-chips">
            {["All", "Pending", "Resolved"].map((status) => (
              <button
                key={status}
                type="button"
                className={`pc-chip ${statusFilter === status ? "active" : ""}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="pc-empty">Loading tickets...</div>
        ) : filteredTickets.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "18px" }}>
            {filteredTickets.map((ticket) => (
              <article key={ticket.id} className="pc-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                  <div>
                    <h3 style={{ fontSize: "1.05rem" }}>{ticket.user_name}</h3>
                    {ticket.user_email && (
                      <span style={{ fontSize: "0.82rem", color: "var(--pc-text-muted)" }}>{ticket.user_email}</span>
                    )}
                  </div>
                  <span className={`pc-badge ${ticket.status === "Resolved" ? "pc-badge-green" : "pc-badge-amber"}`}>
                    {ticket.status}
                  </span>
                </div>

                <p style={{ margin: "4px 0", color: "var(--pc-text-secondary)", fontSize: "0.92rem", flex: 1 }}>
                  {ticket.issue}
                </p>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: "1px solid var(--pc-border)" }}>
                  <span style={{ fontSize: "0.78rem", color: "var(--pc-text-muted)" }}>Ticket #{ticket.id}</span>
                  {ticket.status === "Pending" ? (
                    <button type="button" className="pc-btn pc-btn-primary pc-btn-sm" onClick={() => handleStatusUpdate(ticket.id, "Resolved")}>
                      Mark Resolved
                    </button>
                  ) : (
                    <button type="button" className="pc-btn pc-btn-secondary pc-btn-sm" onClick={() => handleStatusUpdate(ticket.id, "Pending")}>
                      Reopen
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="pc-empty">No tickets match the current filter.</div>
        )}
      </main>
    </div>
  );
};

export default CustomerSupportDashboard;
