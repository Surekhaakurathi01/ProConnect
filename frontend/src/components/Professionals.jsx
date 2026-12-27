import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import Navbar from './Navbar';
import { api } from '../api/client';

const Professionals = () => {
  const navigate = useNavigate();
  const [professionals, setProfessionals] = useState([]);
  const [selectedProfession, setSelectedProfession] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.get('/professionals');
        if (active) setProfessionals(data.professionals || []);
      } catch (err) {
        if (active) setError(err.message || 'Could not load professionals.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const professions = useMemo(() => {
    const unique = [...new Set(professionals.map((p) => p.profession))];
    return ['All', ...unique];
  }, [professionals]);

  const filtered = useMemo(() => {
    if (selectedProfession === 'All') return professionals;
    return professionals.filter((p) => p.profession === selectedProfession);
  }, [professionals, selectedProfession]);

  const handleBooking = (professional) => {
    localStorage.setItem('bookingProfessional', JSON.stringify(professional));
    navigate(`/booking/${encodeURIComponent(professional.name)}`, {
      state: { professional },
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main className="pc-container" style={{ flex: 1, paddingTop: '44px', paddingBottom: '64px' }}>
        <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Our Professionals</h1>
            <p style={{ margin: 0, color: 'var(--pc-text-secondary)' }}>
              Verified specialists across tech, design, education, and home services.
            </p>
          </div>
          <Link to="/register" className="pc-btn pc-btn-secondary pc-btn-sm">
            List your service
          </Link>
        </div>

        {professions.length > 1 && (
          <div className="pc-chips" style={{ marginBottom: '26px' }}>
            {professions.map((prof) => (
              <button
                key={prof}
                type="button"
                className={`pc-chip ${selectedProfession === prof ? 'active' : ''}`}
                onClick={() => setSelectedProfession(prof)}
              >
                {prof}
              </button>
            ))}
          </div>
        )}

        {loading && <div className="pc-empty">Loading professionals...</div>}
        {error && <div className="pc-alert pc-alert-error">{error}</div>}

        {!loading && !error && (
          <div className="pc-pro-grid">
            {filtered.map((pro) => (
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
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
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
        )}
      </main>

      <footer className="pc-footer">
        <div className="pc-footer-inner">
          <span>© 2026 ProConnect. All rights reserved.</span>
          <div className="pc-footer-links">
            <Link to="/">Home</Link>
            <Link to="/search">Search</Link>
            <Link to="/support">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Professionals;
