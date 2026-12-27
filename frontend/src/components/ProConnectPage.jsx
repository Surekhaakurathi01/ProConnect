import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaRobot, FaSearch, FaShieldAlt, FaCalendarCheck, FaHeadset, FaStar, FaArrowRight } from "react-icons/fa";
import Navbar from "./Navbar";
import "../styles/ProConnectPage.css";
import { api } from "../api/client";
import { useAuth, getDashboardPath } from "../contexts/AuthContext";

const POPULAR_CATEGORIES = ["Web Developer", "Electrician", "Graphic Designer", "Math Tutor", "Plumber"];

const ProConnectPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [heroQuery, setHeroQuery] = useState("");
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hi! I'm your ProConnect AI Assistant. Ask me to find a professional, compare rates, or guide you through booking.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [language, setLanguage] = useState("en");
  const [lastSource, setLastSource] = useState("gemini");

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { from: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    try {
      const data = await api.post("/chat", {
        message: trimmed,
        language,
        sessionId: user?.email || "guest",
      });
      if (data.source) setLastSource(data.source);
      setMessages((prev) => [...prev, { from: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "Sorry, I couldn't reach the assistant right now. Please try again." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="pc-landing">
      <Navbar />

      {/* Hero Section */}
      <section className="pc-hero">
        <div className="pc-hero-inner">
          <div className="pc-eyebrow">
            <FaStar size={12} /> Trusted marketplace for verified professionals
          </div>
          <h1>
            Hire the right <span>professional</span>, right when you need one.
          </h1>
          <p className="pc-hero-subtitle">
            Browse vetted experts across technology, design, education, and home services. Transparent pricing, instant scheduling, and 24/7 AI assistance.
          </p>

          <form className="pc-hero-search" onSubmit={handleHeroSearch}>
            <FaSearch size={15} />
            <input
              type="text"
              placeholder="Search for Web Developer, Electrician, Tutor..."
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
            />
            <button type="submit" className="pc-btn pc-btn-primary">
              Search <FaArrowRight size={12} />
            </button>
          </form>

          <div className="pc-hero-popular">
            <span>Popular:</span>
            {POPULAR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className="pc-hero-tag"
                onClick={() => navigate(`/search?q=${encodeURIComponent(cat)}`)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="pc-stats-strip">
          <div className="pc-stat-item">
            <strong>10+</strong>
            <span>Service Categories</span>
          </div>
          <div className="pc-stat-item">
            <strong>4.8★</strong>
            <span>Average Rating</span>
          </div>
          <div className="pc-stat-item">
            <strong>5</strong>
            <span>Payment Options</span>
          </div>
          <div className="pc-stat-item">
            <strong>24/7</strong>
            <span>AI Support Assistant</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="pc-section">
        <div className="pc-section-header">
          <h2>Built for speed, trust, and clarity</h2>
          <p>Everything customers and service providers need in one modern platform.</p>
        </div>

        <div className="pc-feature-grid">
          <div className="pc-feature-card">
            <div className="pc-feature-icon"><FaShieldAlt /></div>
            <h3>Verified Professionals</h3>
            <p>Every specialist lists qualifications, experience, ratings, and upfront pricing so you hire with full confidence.</p>
          </div>
          <div className="pc-feature-card">
            <div className="pc-feature-icon"><FaCalendarCheck /></div>
            <h3>Seamless Scheduling</h3>
            <p>Book appointments in seconds, track live confirmation status in your dashboard, and manage payments effortlessly.</p>
          </div>
          <div className="pc-feature-card">
            <div className="pc-feature-icon"><FaHeadset /></div>
            <h3>Dedicated Support & AI</h3>
            <p>Get instant multilingual answers from our Gemini-powered assistant or submit tickets directly to Customer Support.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="pc-section pc-section-muted">
        <div className="pc-section-header">
          <h2>How ProConnect works</h2>
          <p>From discovery to completed job in three straightforward steps.</p>
        </div>

        <div className="pc-steps-grid">
          <div className="pc-step">
            <div className="pc-step-num">1</div>
            <h3>Search & Compare</h3>
            <p>Filter verified professionals by service, qualification, rating, and rate per hour or session.</p>
          </div>
          <div className="pc-step">
            <div className="pc-step-num">2</div>
            <h3>Pick a Time Slot</h3>
            <p>Choose your preferred date, time, notes, and payment method to submit a booking request.</p>
          </div>
          <div className="pc-step">
            <div className="pc-step-num">3</div>
            <h3>Track to Completion</h3>
            <p>Follow booking confirmations and updates directly from your role-specific dashboard.</p>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="pc-cta-wrap">
        <div className="pc-cta-banner">
          <div>
            <h2>Ready to get started?</h2>
            <p>Book a trusted expert today or list your own skills to reach new clients on ProConnect.</p>
          </div>
          <div className="pc-cta-actions">
            <Link to={user ? getDashboardPath(user.role) : "/professionals"} className="pc-btn pc-btn-primary">
              {user ? "Go to Dashboard" : "Browse Professionals"}
            </Link>
            <Link to="/register" className="pc-btn pc-btn-secondary">
              Join as a Pro
            </Link>
          </div>
        </div>
      </section>

      <footer className="pc-footer">
        <div className="pc-footer-inner">
          <span>© 2026 ProConnect. All rights reserved.</span>
          <div className="pc-footer-links">
            <Link to="/search">Search</Link>
            <Link to="/professionals">Professionals</Link>
            <Link to="/register">Register as Pro</Link>
            <Link to="/support">Support</Link>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant */}
      <button
        type="button"
        className="pc-chat-toggle"
        onClick={() => setChatOpen((prev) => !prev)}
        title="Chat with AI Assistant"
      >
        <FaRobot size={18} />
        <span>AI Assistant</span>
      </button>

      <div className={`pc-chatbox ${chatOpen ? "active" : ""}`}>
        <div className="pc-chatbox-header">
          <div className="pc-chatbox-title">
            <FaRobot size={18} />
            <div>
              <strong>ProConnect AI</strong>
              <small>{lastSource === "gemini" ? "Powered by Gemini" : "Live assistant"}</small>
            </div>
          </div>
          <div className="pc-chatbox-controls">
            <select
              className="pc-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Assistant language"
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="fr">FR</option>
              <option value="hi">HI</option>
              <option value="de">DE</option>
            </select>
            <button type="button" className="pc-chat-close" onClick={() => setChatOpen(false)} aria-label="Close chat">
              ×
            </button>
          </div>
        </div>

        <div className="pc-chatbox-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`pc-msg ${msg.from}`}>
              {msg.text}
            </div>
          ))}
          {sending && <div className="pc-msg bot">Thinking...</div>}
        </div>

        <div className="pc-chatbox-input">
          <input
            type="text"
            placeholder="Ask about a service or rate..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button type="button" className="pc-btn pc-btn-primary pc-btn-sm" onClick={handleSend} disabled={sending}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProConnectPage;
