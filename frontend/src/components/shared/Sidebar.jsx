import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, BookOpen, LogOut, Sparkles, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: '#6366f1' },
  { to: '/documents', icon: FileText, label: 'Documents', color: '#06b6d4' },
  { to: '/flashcards', icon: BookOpen, label: 'Flashcards', color: '#8b5cf6' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('See you next time!');
    navigate('/login');
  };

  return (
    <aside style={{
      width: '240px', minHeight: '100vh', flexShrink: 0,
      background: 'rgba(13,17,23,0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', flexDirection: 'column',
      padding: '1.5rem 0.875rem',
      position: 'sticky', top: 0, height: '100vh', overflowY: 'auto'
    }}>
      {/* Logo */}
      <div style={{ padding: '0 0.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(99,102,241,0.4)'
          }}>
            <Sparkles size={17} color="white" />
          </div>
          <div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.05rem', fontWeight: 700, color: '#f0f4ff', letterSpacing: '-0.02em' }}>LearnAI</div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', marginTop: '-1px', letterSpacing: '0.04em' }}>AI STUDY ASSISTANT</div>
          </div>
        </div>
      </div>

      {/* Nav label */}
      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.12em', textTransform: 'uppercase', padding: '0 0.75rem', marginBottom: '0.5rem' }}>
        Navigation
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {navItems.map(({ to, icon: Icon, label, color }) => (
          <NavLink key={to} to={to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.625rem 0.75rem', borderRadius: '10px',
            textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem',
            transition: 'all 0.2s',
            background: isActive ? 'rgba(99,102,241,0.12)' : 'transparent',
            color: isActive ? '#f0f4ff' : 'rgba(255,255,255,0.45)',
            border: isActive ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
            boxShadow: isActive ? '0 2px 12px rgba(99,102,241,0.15)' : 'none'
          })}>
            {({ isActive }) => (
              <>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '7px', flexShrink: 0,
                  background: isActive ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s'
                }}>
                  <Icon size={15} color={isActive ? color : 'rgba(255,255,255,0.4)'} />
                </div>
                {label}
                {isActive && (
                  <div style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: color, boxShadow: '0 0 8px ' + color }} />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '1rem 0' }} />

      {/* Profile link */}
      <NavLink to="/profile" style={({ isActive }) => ({
        display: 'flex', alignItems: 'center', gap: '0.625rem',
        padding: '0.625rem 0.75rem', borderRadius: '10px',
        textDecoration: 'none', marginBottom: '0.5rem',
        background: isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
        border: '1px solid transparent',
        transition: 'all 0.2s'
      })}>
        <div style={{
          width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #6366f1, #ec4899)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: '0.8rem', fontWeight: 700,
          boxShadow: '0 2px 8px rgba(99,102,241,0.3)'
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f0f4ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
        </div>
      </NavLink>

      <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'flex-start', color: 'rgba(244,63,94,0.7)', gap: '0.625rem' }}>
        <LogOut size={15} /> Log out
      </button>
    </aside>
  );
}
