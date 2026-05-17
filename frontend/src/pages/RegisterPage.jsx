import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Loader2, Check, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services';
import toast from 'react-hot-toast';

const pwChecks = [
  { label: 'At least 8 characters', test: pw => pw.length >= 8 },
  { label: 'Uppercase letter', test: pw => /[A-Z]/.test(pw) },
  { label: 'Lowercase letter', test: pw => /[a-z]/.test(pw) },
  { label: 'Number', test: pw => /\d/.test(pw) }
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!pwChecks.every(c => c.test(form.password))) e.password = 'Password does not meet requirements';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await authService.register(form);
      login(data.token, data.user);
      toast.success('Welcome to LearnAI!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const strength = pwChecks.filter(c => c.test(form.password)).length;
  const strengthColors = ['#f43f5e', '#f59e0b', '#10b981', '#6366f1'];
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="orb" style={{ width: '500px', height: '500px', background: 'rgba(139,92,246,0.12)', top: '-150px', right: '-150px' }} />
      <div className="orb" style={{ width: '350px', height: '350px', background: 'rgba(236,72,153,0.08)', bottom: '-80px', left: '-80px' }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }} className="fade-up">
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ width: '64px', height: '64px', margin: '0 auto 1.25rem', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(139,92,246,0.45)', animation: 'float 3s ease-in-out infinite' }}>
            <Sparkles size={30} color="white" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '2rem', fontWeight: 700, color: '#f0f4ff', letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>Start learning smarter</h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.9rem' }}>Create your free account in seconds</p>
        </div>

        <div className="glass-card" style={{ padding: '2.25rem', borderRadius: '24px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            <div>
              <label className="label">Full name</label>
              <input className={'input' + (errors.name ? ' error' : '')} placeholder="Jane Doe" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} autoComplete="name" />
              {errors.name && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: '0.375rem' }}>{errors.name}</p>}
            </div>

            <div>
              <label className="label">Email address</label>
              <input type="email" className={'input' + (errors.email ? ' error' : '')} placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} autoComplete="email" />
              {errors.email && <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: '0.375rem' }}>{errors.email}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} className={'input' + (errors.password ? ' error' : '')} placeholder="Create a strong password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} style={{ paddingRight: '3rem' }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {form.password && (
                <div style={{ marginTop: '0.875rem' }}>
                  {/* Strength bar */}
                  <div style={{ display: 'flex', gap: '3px', marginBottom: '0.625rem' }}>
                    {[0,1,2,3].map(i => (
                      <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i < strength ? strengthColors[strength - 1] : 'rgba(255,255,255,0.08)', transition: 'background 0.3s', boxShadow: i < strength ? '0 0 6px ' + strengthColors[strength - 1] : 'none' }} />
                    ))}
                  </div>
                  {strength > 0 && <p style={{ fontSize: '0.72rem', fontWeight: 600, color: strengthColors[strength - 1], marginBottom: '0.5rem' }}>{strengthLabels[strength - 1]}</p>}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {pwChecks.map(({ label, test }) => {
                      const ok = test(form.password);
                      return (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: ok ? 'var(--emerald)' : 'rgba(255,255,255,0.3)' }}>
                          {ok ? <Check size={11} /> : <X size={11} />} {label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-xl" style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }} disabled={loading}>
              {loading ? <><div className="spinner" />Creating account...</> : <>Create account <ArrowRight size={17} /></>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'rgba(255,255,255,0.35)', fontSize: '0.875rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
