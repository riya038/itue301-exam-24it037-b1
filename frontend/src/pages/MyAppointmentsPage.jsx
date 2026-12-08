import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch('/appointments/my', { token });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('failed');
        setAppointments(res.data.data);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;
    try {
      const res = await apiFetch(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }
      if (!res.ok) return alert(res.data?.message || 'Could not cancel');
      const updated = res.data.data;
      // update just this item from the response (no re-fetch); keep populated doctor
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? { ...a, ...updated, doctorId: a.doctorId } : a)));
    } catch {
      alert('Network error while cancelling');
    }
  };

  const visible = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (typeFilter === 'All' || a.visitType === typeFilter)
  );

  if (loading) return <div className="page"><p>Loading your appointments…</p></div>;
  if (error) return <div className="page"><p className="msg error">{error}</p></div>;

  return (
    <div className="page">
      <header className="page-heading appointments-heading">
        <div>
          <p className="eyebrow">Your care at a glance</p>
          <h2>My appointments</h2>
          <p className="page-lead">Review your upcoming and past visits, or filter by status and visit type.</p>
        </div>
        <span className="results-count">{visible.length} {visible.length === 1 ? 'appointment' : 'appointments'}</span>
      </header>
      <div className="filters">
        <label>Appointment status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s === 'All' ? 'All statuses' : s.replace(/-/g, ' ')}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {['All', 'in-person', 'video'].map((s) => <option key={s} value={s}>{s === 'All' ? 'All visit types' : s === 'video' ? 'Video consultation' : 'In person'}</option>)}
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">＋</span>
          <h3>No appointments found</h3>
          <p>Try changing your filters or book a new appointment to get started.</p>
          <Link to="/book">Book an appointment</Link>
        </div>
      ) : (
        <div className="grid">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name || 'Unknown'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
