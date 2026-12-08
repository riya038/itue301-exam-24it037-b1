import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, TIME_SLOTS } from '../utils/api';

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { type: 'success' | 'error', text }

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch('/doctors');
        if (res.ok) setDoctors(res.data.data.filter((d) => d.isAvailable));
      } finally {
        setLoadingDoctors(false);
      }
    })();
  }, []);

  // derived during render (no separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e) => {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/appointments', { method: 'POST', token, body: { doctorId, date, timeSlot, visitType } });
      if (res.ok) setResult({ type: 'success', text: `Appointment booked! Your appointment number: ${res.data.data.appointmentNo}` });
      else setResult({ type: 'error', text: res.data?.message || 'Booking failed' });
    } catch {
      setResult({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) return <div className="page"><p>Loading doctors…</p></div>;

  return (
    <div className="page">
      <header className="page-heading">
        <p className="eyebrow">Find the care you need</p>
        <h2>Book an appointment</h2>
        <p className="page-lead">Choose a doctor and a time that works for you. Your appointment details will be ready as soon as you confirm.</p>
      </header>
      <div className="booking-layout">
        <section className="surface booking-form">
          <form onSubmit={submit} className="form">
            <label>Choose a doctor
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
                <option value="">Select a doctor</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>{d.name} ({d.specialization}) - ₹{d.consultationFee}</option>
                ))}
              </select>
            </label>
            <label>Appointment date
              <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label>Available time
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label>Visit type
              <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
                <option value="in-person">In person</option>
                <option value="video">Video consultation</option>
              </select>
            </label>
            <p className="fee">Estimated fee: ₹{payableFee ?? '—'}</p>
            <button type="submit" disabled={submitting}>{submitting ? 'Booking…' : 'Confirm appointment'}</button>
          </form>
          {result && <p className={`msg ${result.type}`} role="status">{result.text}</p>}
        </section>
        <aside className="surface booking-aside">
          <span className="aside-icon" aria-hidden="true">✚</span>
          <h3>A better visit starts here</h3>
          <p>Pick the appointment type that suits you. Video visits are available at a reduced consultation fee.</p>
          <ul>
            <li><span>✓</span> Choose from available doctors</li>
            <li><span>✓</span> Select a convenient time slot</li>
            <li><span>✓</span> Manage your booking anytime</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
