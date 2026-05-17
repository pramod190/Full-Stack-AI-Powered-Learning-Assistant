import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Clock, Send } from 'lucide-react';
import { quizService } from '../services';
import toast from 'react-hot-toast';

export default function QuizTakePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => quizService.getById(id).then(r => r.data)
  });

  if (isLoading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}>
      <div className="spinner spinner-brand" style={{ width:'36px', height:'36px', borderWidth:'3px' }} />
    </div>
  );

  const quiz = data?.quiz;
  if (!quiz) return <div style={{ padding:'2rem', color:'rgba(255,255,255,0.4)' }}>Quiz not found.</div>;
  if (quiz.isCompleted) { navigate('/quizzes/' + id + '/results', { replace: true }); return null; }

  const totalQ = quiz.questions.length;
  const answered = Object.keys(answers).length;
  const q = quiz.questions[current];
  const labels = ['A','B','C','D'];
  const mm = String(Math.floor(elapsed/60)).padStart(2,'0');
  const ss = String(elapsed % 60).padStart(2,'0');

  const handleSubmit = async () => {
    if (answered < totalQ && !confirm('You have ' + (totalQ-answered) + ' unanswered question(s). Submit anyway?')) return;
    setSubmitting(true);
    try {
      const arr = quiz.questions.map((_,i) => ({ questionIndex:i, selectedOption: answers[i] ?? -1 })).filter(a => a.selectedOption >= 0);
      await quizService.submit(id, { answers: arr, timeTaken: elapsed });
      toast.success('Quiz submitted!');
      navigate('/quizzes/' + id + '/results');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submit failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page-container" style={{ maxWidth: '760px' }}>
      {/* Top bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ color:'rgba(255,255,255,0.4)' }}>
          <ChevronLeft size={16} /> Back
        </button>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'100px', padding:'0.375rem 0.875rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(255,255,255,0.6)', fontFamily:"'Space Grotesk',sans-serif" }}>
          <Clock size={14} color="#6366f1" /> {mm}:{ss}
        </div>
      </div>

      {/* Title */}
      <div style={{ marginBottom:'1.5rem' }} className="fade-up">
        <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.625rem', fontWeight:700, color:'#f0f4ff', letterSpacing:'-0.03em' }}>{quiz.title}</h1>
        <p style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.35)', marginTop:'0.3rem' }}>
          {answered} of {totalQ} answered
        </p>
      </div>

      {/* Overall progress bar */}
      <div className="progress-track" style={{ height:'5px', marginBottom:'1.75rem' }}>
        <div className="progress-fill" style={{ width: (answered/totalQ*100) + '%' }} />
      </div>

      {/* Question bubbles */}
      <div style={{ display:'flex', gap:'0.375rem', flexWrap:'wrap', marginBottom:'1.75rem' }}>
        {quiz.questions.map((_,i) => (
          <button key={i} onClick={() => setCurrent(i)} style={{
            width:'32px', height:'32px', borderRadius:'50%', border:'none', cursor:'pointer',
            fontFamily:"'Space Grotesk',sans-serif", fontSize:'0.72rem', fontWeight:700,
            background: i === current
              ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
              : answers[i] !== undefined
              ? 'rgba(16,185,129,0.2)'
              : 'rgba(255,255,255,0.06)',
            color: i === current ? 'white' : answers[i] !== undefined ? '#6ee7b7' : 'rgba(255,255,255,0.4)',
            outline: i === current ? 'none' : answers[i] !== undefined ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.08)',
            boxShadow: i === current ? '0 4px 14px rgba(99,102,241,0.4)' : 'none',
            transition:'all 0.15s'
          }}>
            {i+1}
          </button>
        ))}
      </div>

      {/* Question card */}
      <div className="glass-card fade-up" style={{ padding:'2rem', marginBottom:'1.5rem', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:0, left:'5%', right:'5%', height:'1px', background:'linear-gradient(90deg,transparent,rgba(99,102,241,0.4),transparent)' }} />

        <div style={{ display:'flex', alignItems:'flex-start', gap:'1rem', marginBottom:'1.75rem' }}>
          <div style={{ width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:'0.85rem', color:'white', flexShrink:0, boxShadow:'0 4px 14px rgba(99,102,241,0.35)' }}>
            {current+1}
          </div>
          <p style={{ fontSize:'1.05rem', fontWeight:600, lineHeight:1.55, color:'#f0f4ff', paddingTop:'4px' }}>{q.question}</p>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {q.options.map((opt, i) => {
            const selected = answers[current] === i;
            return (
              <button key={i} onClick={() => setAnswers(prev => ({ ...prev, [current]:i }))} style={{
                display:'flex', alignItems:'center', gap:'0.875rem', padding:'0.875rem 1rem',
                border:'1px solid ' + (selected ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.07)'),
                borderRadius:'12px',
                background: selected ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                cursor:'pointer', textAlign:'left', width:'100%',
                transition:'all 0.15s',
                boxShadow: selected ? '0 0 0 1px rgba(99,102,241,0.3), 0 4px 16px rgba(99,102,241,0.15)' : 'none'
              }}
                onMouseEnter={e => { if (!selected) { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.12)'; } }}
                onMouseLeave={e => { if (!selected) { e.currentTarget.style.background='rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; } }}
              >
                <span style={{ width:'30px', height:'30px', borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.78rem', background: selected ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,0.06)', color: selected ? 'white' : 'rgba(255,255,255,0.4)', boxShadow: selected ? '0 2px 8px rgba(99,102,241,0.4)' : 'none', transition:'all 0.15s' }}>
                  {labels[i]}
                </span>
                <span style={{ fontSize:'0.9rem', color: selected ? '#f0f4ff' : 'rgba(255,255,255,0.65)', fontWeight: selected ? 600 : 400 }}>{opt}</span>
              </button>
            );
          })}
        </div>

        {q.topic && (
          <p style={{ marginTop:'1.25rem', fontSize:'0.72rem', color:'rgba(255,255,255,0.25)', fontWeight:600, letterSpacing:'0.06em' }}>
            TOPIC: {q.topic.toUpperCase()}
          </p>
        )}
      </div>

      {/* Nav buttons */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'0.75rem' }}>
        <button onClick={() => setCurrent(c => Math.max(0,c-1))} className="btn btn-secondary" disabled={current===0}>
          <ChevronLeft size={16} /> Prev
        </button>
        <button onClick={handleSubmit} className="btn btn-primary" disabled={submitting} style={{ flex:1, justifyContent:'center', background: answered===totalQ ? 'linear-gradient(135deg,#10b981,#059669)' : undefined, boxShadow: answered===totalQ ? '0 4px 20px rgba(16,185,129,0.4)' : undefined }}>
          {submitting ? <><div className="spinner" />Submitting...</> : <><Send size={15} />Submit Quiz</>}
        </button>
        {current < totalQ-1
          ? <button onClick={() => setCurrent(c => c+1)} className="btn btn-secondary">Next <ChevronRight size={16} /></button>
          : <div style={{ width:'100px' }} />
        }
      </div>
    </div>
  );
}
