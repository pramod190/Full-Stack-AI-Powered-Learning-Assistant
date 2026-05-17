import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, CheckCircle, XCircle, Trophy, BookOpen, RotateCcw, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { quizService } from '../services';

function ScoreRing({ score }) {
  const r = 54, c = 2 * Math.PI * r;
  const fill = (score / 100) * c;
  const color = score >= 90 ? '#10b981' : score >= 70 ? '#f59e0b' : '#f43f5e';
  return (
    <div style={{ position: 'relative', width: '148px', height: '148px', margin: '0 auto' }}>
      <svg width="148" height="148" viewBox="0 0 148 148" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="74" cy="74" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <circle cx="74" cy="74" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={fill + ' ' + c} strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 8px ' + color + '80)', transition: 'stroke-dasharray 1s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '2.25rem', fontWeight: 800, color, lineHeight: 1, filter: 'drop-shadow(0 0 12px ' + color + '60)' }}>{score}%</span>
      </div>
    </div>
  );
}

function QuestionRow({ question, userAnswer, index }) {
  const [open, setOpen] = useState(false);
  const ok = userAnswer?.isCorrect;
  const labels = ['A','B','C','D'];
  return (
    <div style={{ border: '1px solid ' + (ok ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'), borderRadius: '14px', overflow: 'hidden', background: ok ? 'rgba(16,185,129,0.03)' : 'rgba(244,63,94,0.03)' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '0.875rem',
        padding: '1rem 1.25rem', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left'
      }}>
        {ok
          ? <CheckCircle size={18} color="#10b981" style={{ flexShrink: 0 }} />
          : <XCircle size={18} color="#f43f5e" style={{ flexShrink: 0 }} />
        }
        <span style={{ flex: 1, fontWeight: 600, fontSize: '0.875rem', color: '#f0f4ff', lineHeight: 1.4 }}>Q{index+1}: {question.question}</span>
        {open ? <ChevronUp size={15} color="rgba(255,255,255,0.3)" /> : <ChevronDown size={15} color="rgba(255,255,255,0.3)" />}
      </button>
      {open && (
        <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: '1rem 0' }}>
            {question.options.map((opt, i) => {
              const isCorrect = i === question.correctAnswer;
              const isUser = userAnswer?.selectedOption === i;
              let bg = 'rgba(255,255,255,0.03)', border = 'rgba(255,255,255,0.06)', color = 'rgba(255,255,255,0.6)';
              if (isCorrect) { bg = 'rgba(16,185,129,0.1)'; border = 'rgba(16,185,129,0.3)'; color = '#6ee7b7'; }
              else if (isUser) { bg = 'rgba(244,63,94,0.1)'; border = 'rgba(244,63,94,0.3)'; color = '#fb7185'; }
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem', borderRadius: '9px', border: '1px solid ' + border, background: bg }}>
                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: isCorrect ? 'rgba(16,185,129,0.2)' : isUser ? 'rgba(244,63,94,0.2)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color, flexShrink: 0 }}>{labels[i]}</span>
                  <span style={{ fontSize: '0.85rem', color, fontWeight: isCorrect || isUser ? 600 : 400 }}>{opt}</span>
                  {isCorrect && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: '#10b981', fontWeight: 700 }}>✓ Correct</span>}
                  {isUser && !isCorrect && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: '#f43f5e', fontWeight: 700 }}>✗ Your answer</span>}
                </div>
              );
            })}
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.875rem' }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.3)', marginBottom: '0.3rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Explanation</p>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.65 }}>{question.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuizResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['quiz-results', id],
    queryFn: () => quizService.getResults(id).then(r => r.data)
  });

  if (isLoading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}><div className="spinner spinner-brand" style={{ width:'36px', height:'36px', borderWidth:'3px' }} /></div>;

  const quiz = data?.quiz;
  if (!quiz) return <div style={{ padding:'2rem', color:'rgba(255,255,255,0.4)' }}>Results not found.</div>;

  const gradeMessages = { A:'Outstanding! 🏆', B:'Great work! 🌟', C:'Good effort! 💪', D:'Keep going! 📚', F:"Don't give up! 🔄" };
  const gradeColors = { A:'#10b981', B:'#06b6d4', C:'#f59e0b', D:'#f59e0b', F:'#f43f5e' };
  const gc = gradeColors[quiz.grade] || '#6366f1';
  const fmtTime = (s) => s ? Math.floor(s/60) + 'm ' + (s%60) + 's' : '—';

  return (
    <div className="page-container" style={{ maxWidth: '780px' }}>
      <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', color: 'rgba(255,255,255,0.4)' }}>
        <ChevronLeft size={16} /> Back
      </button>

      {/* Score card */}
      <div className="glass-card fade-up" style={{ padding: '2.5rem', textAlign: 'center', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-40px', left: '50%', transform: 'translateX(-50%)', width: '200px', height: '200px', borderRadius: '50%', background: gc, filter: 'blur(80px)', opacity: 0.12, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px', background: 'linear-gradient(90deg,transparent,' + gc + '60,transparent)' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', fontWeight: 600 }}>
          <Trophy size={14} color="#f59e0b" fill="#f59e0b" /> Quiz Complete
        </div>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#f0f4ff', marginBottom: '0.25rem' }}>{quiz.title}</h1>
        <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.3)', marginBottom: '2rem' }}>{quiz.document?.title}</p>

        <ScoreRing score={quiz.score} />

        <div style={{ marginTop: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', borderRadius: '100px', background: gc + '18', color: gc, fontWeight: 700, fontSize: '1.05rem', border: '1px solid ' + gc + '30', boxShadow: '0 0 20px ' + gc + '20' }}>
          Grade {quiz.grade} — {gradeMessages[quiz.grade]}
        </div>

        <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Correct', value: quiz.correctAnswers, color: '#10b981' },
            { label: 'Wrong', value: quiz.totalQuestions - quiz.correctAnswers, color: '#f43f5e' },
            { label: 'Total', value: quiz.totalQuestions, color: '#f0f4ff' },
            ...(quiz.timeTaken ? [{ label: 'Time', value: fmtTime(quiz.timeTaken), color: '#6366f1' }] : [])
          ].map(({ label, value, color }) => (
            <div key={label}>
              <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '2rem', fontWeight: 800, color, lineHeight: 1, filter: 'drop-shadow(0 0 10px ' + color + '40)' }}>{value}</p>
              <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: '0.25rem' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
        <Link to={'/documents/' + quiz.document?._id} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
          <BookOpen size={15} /> Back to Document
        </Link>
        <Link to="/documents" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
          <RotateCcw size={15} /> New Session
        </Link>
      </div>

      {/* Question review */}
      <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '0.875rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        Question Review
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
        {quiz.questions.map((q, i) => {
          const ua = quiz.userAnswers?.find(a => a.questionIndex === i);
          return <QuestionRow key={i} question={q} userAnswer={ua} index={i} />;
        })}
      </div>
    </div>
  );
}
