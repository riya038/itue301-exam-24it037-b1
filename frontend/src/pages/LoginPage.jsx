import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await apiFetch('/auth/register', { method: 'POST', body: form });
        if (!res.ok) return setMessage(res.data?.message || 'Registration failed');
        setMode('login');
        setMessage('Registered successfully. Please login.');
        return;
      }
      const res = await apiFetch('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
      if (!res.ok) return setMessage(res.data?.message || 'Login failed');
      login(res.data);
      navigate(res.data.user.role === 'doctor' ? '/doctor' : '/book');
    } catch {
      setMessage('Network error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-intro">
        <p className="eyebrow">Your health, made simpler</p>
        <h1>Care that fits your life.</h1>
        <p className="page-lead">Book trusted care, manage your visits, and connect with your doctor — all in one calm, convenient place.</p>
        <div className="auth-highlight">
          <span className="highlight-icon" aria-hidden="true">✚</span>
          <div className="highlight-copy">
            <strong>Healthcare, on your terms</strong>
            <span>Choose an in-person visit or meet your doctor by video.</span>
          </div>
        </div>
      </section>
      <section className="auth-card">
        <p className="eyebrow">{mode === 'login' ? 'Patient portal' : 'Get started'}</p>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="auth-subtitle">{mode === 'login' ? 'Sign in to continue to your care.' : 'Register as a patient to book your first visit.'}</p>
        <form onSubmit={submit} className="form">
          {mode === 'register' && (
            <>
              <label>Full name<input name="name" value={form.name} onChange={onChange} autoComplete="name" required /></label>
              <label>Phone number<input name="phone" value={form.phone} onChange={onChange} autoComplete="tel" required placeholder="10 digits" /></label>
            </>
          )}
          <label>Email address<input type="email" name="email" value={form.email} onChange={onChange} autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={onChange} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></label>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        {message && <p className="msg" role="status">{message}</p>}
        <p className="auth-switch">
          {mode === 'login' ? 'New to MediSlot? ' : 'Already have an account? '}
          <button className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage(''); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </div>
  );
}
