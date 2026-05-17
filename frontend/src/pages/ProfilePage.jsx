import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services';
import { User, Lock, Save, Loader2, Eye, EyeOff, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [nameLoading, setNameLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [showPw, setShowPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');

  const updateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.length < 2) return toast.error('Name must be at least 2 characters');
    setNameLoading(true);
    try {
      const { data } = await authService.updateProfile({ name });
      updateUser({ name: data.user.name });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally { setNameLoading(false); }
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8) { setPwError('Password must be at least 8 characters'); return; }
    setPwLoading(true);
    try {
      await authService.updatePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword:'', newPassword:'', confirm:'' });
      toast.success('Password updated!');
    } catch (err) {
      setPwError(err.response?.data?.error || 'Update failed');
    } finally { setPwLoading(false); }
  };

  const initial = user?.name?.charAt(0).toUpperCase();

  return (
    <div className="page-container" style={{ maxWidth:'680px' }}>
      <div style={{ marginBottom:'2rem' }} className="fade-up">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account settings</p>
      </div>

      {/* Avatar header */}
      <div className="glass-card fade-up" style={{ padding:'2rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'1.5rem', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(90deg,transparent,rgba(99,102,241,0.4),transparent)' }} />
        <div style={{ position:'relative', flexShrink:0 }}>
          <div style={{ width:'72px', height:'72px', borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:'1.75rem', fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", boxShadow:'0 8px 24px rgba(99,102,241,0.4)' }}>
            {initial}
          </div>
          <div style={{ position:'absolute', inset:'-3px', borderRadius:'50%', background:'conic-gradient(from 0deg,#6366f1,#8b5cf6,#ec4899,#6366f1)', zIndex:-1, animation:'spin 4s linear infinite', opacity:0.5 }} />
        </div>
        <div>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.2rem', color:'#f0f4ff' }}>{user?.name}</h2>
          <p style={{ color:'rgba(255,255,255,0.35)', fontSize:'0.85rem', marginTop:'0.25rem' }}>{user?.email}</p>
          <span className="badge" style={{ background:'rgba(16,185,129,0.1)', color:'#6ee7b7', border:'1px solid rgba(16,185,129,0.2)', marginTop:'0.5rem', fontSize:'0.68rem' }}>
            ● Active account
          </span>
        </div>
      </div>

      {/* Personal info */}
      <div className="glass-card fade-up" style={{ padding:'2rem', marginBottom:'1.25rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.5rem' }}>
          <div style={{ width:'30px', height:'30px', borderRadius:'8px', background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <User size={14} color="#818cf8" />
          </div>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f0f4ff' }}>Personal Information</h3>
        </div>

        <form onSubmit={updateProfile} style={{ display:'flex', flexDirection:'column', gap:'1.125rem' }}>
          <div>
            <label className="label">Full name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="label">Email address</label>
            <input className="input" value={user?.email} disabled style={{ opacity:0.4, cursor:'not-allowed' }} />
            <p style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.25)', marginTop:'0.3rem' }}>Email cannot be changed</p>
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={nameLoading} style={{ width:'fit-content' }}>
              {nameLoading ? <><div className="spinner" />Saving...</> : <><Save size={15} />Save Changes</>}
            </button>
          </div>
        </form>
      </div>

      {/* Change password */}
      <div className="glass-card fade-up" style={{ padding:'2rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.5rem' }}>
          <div style={{ width:'30px', height:'30px', borderRadius:'8px', background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Shield size={14} color="#fcd34d" />
          </div>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f0f4ff' }}>Change Password</h3>
        </div>

        <form onSubmit={updatePassword} style={{ display:'flex', flexDirection:'column', gap:'1.125rem' }}>
          {[
            { field:'currentPassword', label:'Current password', placeholder:'Enter current password' },
            { field:'newPassword', label:'New password', placeholder:'Enter new password' },
            { field:'confirm', label:'Confirm new password', placeholder:'Repeat new password' }
          ].map(({ field, label, placeholder }, i) => (
            <div key={field}>
              <label className="label">{label}</label>
              <div style={{ position:'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input"
                  placeholder={placeholder}
                  value={pwForm[field]}
                  onChange={e => setPwForm(p => ({ ...p, [field]: e.target.value }))}
                  style={{ paddingRight: i > 0 ? '3rem' : undefined }}
                />
                {i > 0 && (
                  <button type="button" onClick={() => setShowPw(s => !s)} style={{ position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'rgba(255,255,255,0.3)', display:'flex' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                )}
              </div>
            </div>
          ))}

          {pwError && (
            <div style={{ background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:'10px', padding:'0.75rem 1rem', fontSize:'0.85rem', color:'#fb7185' }}>
              {pwError}
            </div>
          )}

          <div>
            <button type="submit" className="btn btn-primary" disabled={pwLoading || !pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirm} style={{ width:'fit-content' }}>
              {pwLoading ? <><div className="spinner" />Updating...</> : <><Lock size={15} />Update Password</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
