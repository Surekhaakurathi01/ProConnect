import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCheckCircle, FaStar } from 'react-icons/fa';
import Navbar from './Navbar';
import { api } from '../api/client';
import { useAuth, getDashboardPath } from '../contexts/AuthContext';

const PAYMENT_OPTIONS = ['Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cash on Visit'];

const Booking = () => {
  const { professionalName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [professional, setProfessional] = useState(location.state?.professional || null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    date: '',
    time: '',
    paymentMethod: '',
    notes: '',
  });
  const [bookingResult, setBookingResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!professional && professionalName) {
      api
        .get(`/professionals/${encodeURIComponent(decodeURIComponent(professionalName))}`)
        .then((data) => setProfessional(data.professional))
        .catch(() => {});
    }
  }, [professional, professionalName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post('/bookings', {
        user_name: formData.name,
        user_email: formData.email,
        professional_id: professional?.id,
        professional_name: professional?.name || decodeURIComponent(professionalName),
        date: formData.date,
        time: formData.time,
        payment_method: formData.paymentMethod,
        notes: formData.notes,
      });
      setBookingResult(data.booking);
    } catch (err) {
      setError(err.message || 'Could not create booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayName = professional?.name || decodeURIComponent(professionalName);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main className="pc-container" style={{ flex: 1, paddingTop: '36px', paddingBottom: '64px', maxWidth: '960px' }}>
        <Link
          to="/professionals"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--pc-text-secondary)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '20px' }}
        >
          <FaArrowLeft size={12} /> Back to Professionals
        </Link>

        <h1 style={{ fontSize: '1.9rem', marginBottom: '24px' }}>Book appointment with {displayName}</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'start' }}>
          {/* Professional summary card */}
          {professional && (
            <aside className="pc-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '18px' }}>
                <img
                  src={professional.image}
                  alt={professional.name}
                  style={{ width: '72px', height: '72px', borderRadius: '16px', objectFit: 'cover', border: '1px solid var(--pc-border)' }}
                />
                <div>
                  <h2 style={{ fontSize: '1.2rem' }}>{professional.name}</h2>
                  <p style={{ margin: '2px 0 0', color: 'var(--pc-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                    {professional.profession}
                  </p>
                </div>
              </div>

              <div className="pc-pro-details">
                <div className="pc-pro-detail-row">
                  <span>Qualification</span>
                  <strong>{professional.qualification}</strong>
                </div>
                <div className="pc-pro-detail-row">
                  <span>Experience</span>
                  <strong>{professional.experience || 'Verified'}</strong>
                </div>
                <div className="pc-pro-detail-row">
                  <span>Rating</span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <FaStar color="#f59e0b" size={13} /> {professional.rating || 4.8}
                  </strong>
                </div>
                <div className="pc-pro-detail-row">
                  <span>Rate</span>
                  <strong style={{ color: 'var(--pc-primary)', fontSize: '1rem' }}>{professional.price}</strong>
                </div>
              </div>
            </aside>
          )}

          {/* Booking form or confirmation */}
          <section className="pc-card" style={{ padding: '28px' }}>
            {bookingResult ? (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <FaCheckCircle size={48} color="#059669" />
                <h2 style={{ fontSize: '1.4rem' }}>Booking Confirmed!</h2>
                <p style={{ margin: 0, color: 'var(--pc-text-secondary)', fontSize: '0.92rem' }}>
                  Reference <strong>#{bookingResult.id}</strong> with {bookingResult.professional_name}
                </p>

                <div className="pc-pro-details" style={{ width: '100%', textAlign: 'left', marginTop: '8px' }}>
                  <div className="pc-pro-detail-row"><span>Date</span><strong>{bookingResult.date}</strong></div>
                  <div className="pc-pro-detail-row"><span>Time</span><strong>{bookingResult.time}</strong></div>
                  <div className="pc-pro-detail-row"><span>Payment</span><strong>{bookingResult.payment_method} ({bookingResult.payment_status})</strong></div>
                  <div className="pc-pro-detail-row"><span>Status</span><span className="pc-badge pc-badge-amber">{bookingResult.status}</span></div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(user ? getDashboardPath(user.role) : '/professionals')}
                  className="pc-btn pc-btn-primary pc-btn-full"
                  style={{ marginTop: '10px' }}
                >
                  {user ? 'Go to Dashboard' : 'Browse More Professionals'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="pc-form-stack">
                <div className="pc-form-grid-2">
                  <div className="pc-field">
                    <label className="pc-label" htmlFor="book-name">Your Name</label>
                    <input id="book-name" className="pc-input" type="text" name="name" value={formData.name} onChange={handleChange} required />
                  </div>
                  <div className="pc-field">
                    <label className="pc-label" htmlFor="book-email">Email</label>
                    <input id="book-email" className="pc-input" type="email" name="email" value={formData.email} onChange={handleChange} required />
                  </div>
                </div>

                <div className="pc-form-grid-2">
                  <div className="pc-field">
                    <label className="pc-label" htmlFor="book-date">Date</label>
                    <input id="book-date" className="pc-input" type="date" name="date" value={formData.date} onChange={handleChange} required />
                  </div>
                  <div className="pc-field">
                    <label className="pc-label" htmlFor="book-time">Time</label>
                    <input id="book-time" className="pc-input" type="time" name="time" value={formData.time} onChange={handleChange} required />
                  </div>
                </div>

                <div className="pc-field">
                  <label className="pc-label" htmlFor="book-pay">Payment Method</label>
                  <select id="book-pay" className="pc-select" name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} required>
                    <option value="">Select payment method</option>
                    {PAYMENT_OPTIONS.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div className="pc-field">
                  <label className="pc-label" htmlFor="book-notes">Additional Notes (optional)</label>
                  <textarea id="book-notes" className="pc-textarea" name="notes" placeholder="Describe your task or requirements..." value={formData.notes} onChange={handleChange} />
                </div>

                {error && <div className="pc-alert pc-alert-error">{error}</div>}

                <button type="submit" className="pc-btn pc-btn-primary pc-btn-full" disabled={submitting}>
                  {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Booking;
