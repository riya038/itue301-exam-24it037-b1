import { formatDate } from '../utils/api';

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

// presentational: receives data + onCancel, never calls the API
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article className="card">
      <div className="card-head">
        <span className="appointment-no">{appointmentNo}</span>
        <span className="pill" style={{ background: STATUS_COLORS[status] || '#6b7280' }}>{status}</span>
        {visitType === 'video' && <span className="tag-video">VIDEO</span>}
      </div>
      <h3 className="doctor-name">{doctorName}</h3>
      <div className="appointment-details">
        <div className="detail-row"><span>Date</span><strong>{formatDate(date)}</strong></div>
        <div className="detail-row"><span>Time</span><strong>{timeSlot}</strong></div>
        <div className="detail-row"><span>Visit type</span><strong>{visitType === 'video' ? 'Video consultation' : 'In person'}</strong></div>
      </div>
      <div className="card-footer">
        <span className="fee">₹{fee}</span>
        {status === 'booked' && (
          <button className="btn-cancel" onClick={() => onCancel(appointmentNo)}>Cancel booking</button>
        )}
      </div>
    </article>
  );
}
