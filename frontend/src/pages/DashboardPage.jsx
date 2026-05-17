import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FileText, BookOpen, Brain, MessageSquare, TrendingUp, Clock, Star, ChevronRight, Zap } from 'lucide-react';
import { dashboardService } from '../services';
import { useAuth } from '../contexts/AuthContext';
import LoadingScreen from '../components/shared/LoadingScreen';

const STAT_CONFIG = [
  { key: 'totalDocuments',    label: 'Documents',      icon: FileText,      grad: ['#6366f1','#818cf8'], glow: '#6366f1' },
  { key: 'totalFlashcardSets',label: 'Flashcard Sets', icon: BookOpen,      grad: ['#8b5cf6','#a78bfa'], glow: '#8b5cf6' },
  { key: 'totalQuizzes',      label: 'Quizzes',        icon: Brain,         grad: ['#06b6d4','#67e8f9'], glow: '#06b6d4' },
  { key: 'totalFlashcards',   label: 'Total Cards',    icon: Star,          grad: ['#f59e0b','#fcd34d'], glow: '#f59e0b' },
  { key: 'completedQuizzes',  label: 'Completed',      icon: TrendingUp,    grad: ['#10b981','#6ee7b7'], glow: '#10b981' },
  { key: 'totalChatMessages', label: 'AI Messages',    icon: MessageSquare, grad: ['#ec4899','#f9a8d4'], glow: '#ec4899' },
];

function StatCard({ config, value, idx }) {
  const { label, icon: Icon, grad, glow } = config;
  return (
    <div className="glass-card glass-card-lift fade-up" style={{
      padding: '1.5rem', cursor: 'default', animationDelay: idx * 60 + 'ms',
      position: 'relative', overflow: 'hidden'
    }}>
      {/* BG glow */}
      <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', borderRadius: '50%', background: glow, filter: 'blur(40px)', opacity: 0.12, pointerEvents: 'none' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: 'linear-gradient(135deg,' + grad[0] + ',' + grad[1] + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px ' + glow + '40', flexShrink: 0 }}>
          <Icon size={19} color="white" />
        </div>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '2px' }}>
          {label}
        </div>
      </div>

      <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.04em', background: 'linear-gradient(135deg,' + grad[0] + ',' + grad[1] + ')', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        {value ?? 0}
      </div>
    </div>
  );
}

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.get().then(r => r.data)
  });

  if (isLoading) return <LoadingScreen />;

  const { stats = {}, recentActivity = {} } = data || {};
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }} className="fade-up">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
          <Zap size={14} color="#f59e0b" fill="#f59e0b" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {greeting}
          </span>
        </div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '2.25rem', fontWeight: 700, color: '#f0f4ff', letterSpacing: '-0.04em', lineHeight: 1.2 }}>
          Hey, <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: '0.4rem', fontSize: '0.9rem' }}>
          Here's your learning progress at a glance
        </p>
      </div>

      {/* Stats */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {STAT_CONFIG.map((config, i) => (
          <StatCard key={config.key} config={config} value={stats[config.key]} idx={i} />
        ))}
      </div>

      {/* Average score banner */}
      {stats.completedQuizzes > 0 && (
        <div className="glass-card fade-up" style={{ padding: '1.25rem 1.75rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.1))', borderColor: 'rgba(99,102,241,0.2)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(99,102,241,0.4)', flexShrink: 0 }}>
            <TrendingUp size={22} color="white" />
          </div>
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Average quiz score</p>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.75rem', fontWeight: 700, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {stats.averageQuizScore}%
            </p>
          </div>
          <div style={{ marginLeft: 'auto', flex: 1, maxWidth: '200px' }}>
            <div className="progress-track" style={{ height: '8px' }}>
              <div className="progress-fill" style={{ width: stats.averageQuizScore + '%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Recent activity grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

        {/* Recent Docs */}
        <div className="glass-card fade-up" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.95rem', fontWeight: 600, color: '#f0f4ff' }}>Recent Documents</h3>
            <Link to="/documents" style={{ fontSize: '0.78rem', color: '#6366f1', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '2px', opacity: 0.8 }}>
              View all <ChevronRight size={13} />
            </Link>
          </div>
          {recentActivity.documents?.length ? recentActivity.documents.map((doc, i) => (
            <Link key={doc._id} to={'/documents/' + doc._id} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.75rem', borderRadius: '10px', marginBottom: '2px', transition: 'background 0.15s', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={15} color="#818cf8" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#f0f4ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.title}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '1px' }}>
                    <Clock size={10} />{formatDate(doc.createdAt)}
                  </div>
                </div>
                <ChevronRight size={13} color="rgba(255,255,255,0.2)" />
              </div>
            </Link>
          )) : (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <div style={{ width: '48px', height: '48px', margin: '0 auto 0.875rem', borderRadius: '14px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={20} color="rgba(99,102,241,0.4)" />
              </div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.25)', marginBottom: '1rem' }}>No documents yet</p>
              <Link to="/documents" className="btn btn-primary btn-sm">Upload PDF</Link>
            </div>
          )}
        </div>

        {/* Recent Quizzes */}
        <div className="glass-card fade-up" style={{ padding: '1.5rem', animationDelay: '80ms' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '0.95rem', fontWeight: 600, color: '#f0f4ff' }}>Recent Quiz Results</h3>
          </div>
          {recentActivity.quizzes?.length ? recentActivity.quizzes.map(quiz => {
            const gradeGrad = { A: ['#10b981','#34d399'], B: ['#06b6d4','#67e8f9'], C: ['#f59e0b','#fcd34d'], D: ['#f59e0b','#fcd34d'], F: ['#f43f5e','#fb7185'] };
            const g = gradeGrad[quiz.grade] || ['#6366f1','#818cf8'];
            return (
              <Link key={quiz._id} to={'/quizzes/' + quiz._id + '/results'} style={{ textDecoration: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.75rem', borderRadius: '10px', marginBottom: '2px', transition: 'background 0.15s', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: 'linear-gradient(135deg,' + g[0] + ',' + g[1] + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: '0.9rem', color: 'white', flexShrink: 0, boxShadow: '0 2px 8px ' + g[0] + '40' }}>
                    {quiz.grade}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#f0f4ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{quiz.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: '1px' }}>{quiz.score}% · {quiz.totalQuestions} questions</div>
                  </div>
                </div>
              </Link>
            );
          }) : (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <div style={{ width: '48px', height: '48px', margin: '0 auto 0.875rem', borderRadius: '14px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={20} color="rgba(6,182,212,0.4)" />
              </div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.25)' }}>No quizzes taken yet</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
