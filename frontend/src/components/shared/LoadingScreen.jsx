import { Sparkles } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--bg-base)',
      flexDirection: 'column', gap: '1.5rem'
    }}>
      <div style={{ position: 'relative' }}>
        <div style={{
          position: 'absolute', inset: '-12px', borderRadius: '50%',
          background: 'conic-gradient(from 0deg, #6366f1, #8b5cf6, #ec4899, #6366f1)',
          animation: 'spin 1.5s linear infinite',
          opacity: 0.6
        }} />
        <div style={{
          width: '60px', height: '60px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', zIndex: 1,
          boxShadow: '0 0 30px rgba(99,102,241,0.5)'
        }}>
          <Sparkles color="white" size={26} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            animation: 'bounce3d 0.6s ease infinite',
            animationDelay: i * 0.15 + 's'
          }} />
        ))}
      </div>
    </div>
  );
}
