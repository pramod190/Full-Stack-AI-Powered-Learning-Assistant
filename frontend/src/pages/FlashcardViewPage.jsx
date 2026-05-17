import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Star, StarOff, RotateCcw, Trash2, Zap } from 'lucide-react';
import { flashcardService } from '../services';
import toast from 'react-hot-toast';

function FlipCard({ card, onReview }) {
  const [flipped, setFlipped] = useState(false);
  const diffColors = { easy: ['#10b981','#34d399'], medium: ['#f59e0b','#fcd34d'], hard: ['#f43f5e','#fb7185'] };
  const [c1, c2] = diffColors[card.difficulty] || ['#6366f1','#818cf8'];

  return (
    <div className="flip-scene" style={{ width: '100%', maxWidth: '620px', margin: '0 auto', height: '300px' }}>
      <div
        className={'flip-card' + (flipped ? ' flipped' : '')}
        onClick={() => { setFlipped(f => !f); if (!flipped) onReview(); }}
        style={{ cursor: 'pointer' }}
      >
        {/* Front */}
        <div className="flip-face" style={{
          background: 'rgba(13,17,23,0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
          gap: '1.25rem', textAlign: 'center'
        }}>
          {/* Top glow line */}
          <div style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px', background: 'linear-gradient(90deg,transparent,rgba(99,102,241,0.5),transparent)' }} />
          <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.75rem', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.08)' }}>
            Question
          </span>
          <p style={{ fontSize: '1.2rem', fontWeight: 600, color: '#f0f4ff', lineHeight: 1.5, maxWidth: '480px' }}>{card.question}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginTop: 'auto' }}>
            <span className="badge" style={{ background: 'linear-gradient(135deg,' + c1 + '20,' + c2 + '20)', color: c1, border: '1px solid ' + c1 + '30', boxShadow: '0 0 10px ' + c1 + '20' }}>{card.difficulty}</span>
            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)' }}>Tap to reveal answer</span>
          </div>
        </div>

        {/* Back */}
        <div className="flip-face flip-face-back" style={{
          background: 'linear-gradient(135deg, #1a0533 0%, #0f172a 50%, #0c1a3d 100%)',
          border: '1px solid rgba(99,102,241,0.2)',
          boxShadow: '0 20px 60px rgba(99,102,241,0.2), inset 0 1px 0 rgba(255,255,255,0.08)',
          gap: '1.25rem', textAlign: 'center'
        }}>
          <div style={{ position: 'absolute', top: 0, left: '10%', right: '10%', height: '1px', background: 'linear-gradient(90deg,transparent,rgba(139,92,246,0.6),transparent)' }} />
          <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', border: '1px solid rgba(99,102,241,0.25)', padding: '0.25rem 0.75rem', borderRadius: '100px' }}>
            Answer
          </span>
          <p style={{ fontSize: '1.05rem', fontWeight: 500, color: '#e0e7ff', lineHeight: 1.65, maxWidth: '480px' }}>{card.answer}</p>
          {card.reviewCount > 0 && (
            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: 'auto' }}>
              Reviewed {card.reviewCount}×
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FlashcardViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [togglingFav, setTogglingFav] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['flashcard', id],
    queryFn: () => flashcardService.getById(id).then(r => r.data)
  });

  if (isLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner spinner-brand" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
    </div>
  );

  const fc = data?.flashcard;
  if (!fc) return <div style={{ padding: '2rem', color: 'rgba(255,255,255,0.4)' }}>Flashcard set not found.</div>;

  const card = fc.cards[current];
  const progress = ((current + 1) / fc.cards.length) * 100;
  const reviewed = fc.cards.filter(c => c.reviewCount > 0).length;

  const toggleFav = async () => {
    setTogglingFav(true);
    try {
      const { data: res } = await flashcardService.toggleFavourite(id);
      qc.setQueryData(['flashcard', id], prev => ({ ...prev, flashcard: { ...prev.flashcard, isFavourite: res.isFavourite } }));
      toast.success(res.message);
    } catch { toast.error('Failed'); } finally { setTogglingFav(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this flashcard set?')) return;
    await flashcardService.delete(id);
    toast.success('Deleted');
    navigate('/flashcards');
  };

  const handleReview = async () => { try { await flashcardService.markReviewed(id, current); } catch {} };

  return (
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <button onClick={() => navigate('/flashcards')} className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', color: 'rgba(255,255,255,0.4)' }}>
        <ChevronLeft size={16} /> Back
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.75rem', fontWeight: 700, color: '#f0f4ff', letterSpacing: '-0.03em' }}>{fc.setName}</h1>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.35)', marginTop: '0.25rem' }}>
            {fc.document?.title} · {fc.cards.length} cards · {reviewed} reviewed
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={toggleFav} className="btn btn-secondary btn-sm" disabled={togglingFav}>
            {fc.isFavourite ? <Star size={15} fill="#f59e0b" color="#f59e0b" /> : <StarOff size={15} />}
            {fc.isFavourite ? 'Saved' : 'Save'}
          </button>
          <button onClick={handleDelete} className="btn btn-danger btn-sm"><Trash2 size={14} /></button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.04em' }}>Card {current + 1} of {fc.cards.length}</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.25)' }}>{Math.round(progress)}%</span>
        </div>
        <div className="progress-track" style={{ height: '4px' }}>
          <div className="progress-fill" style={{ width: progress + '%' }} />
        </div>
      </div>

      {/* Flip card */}
      <FlipCard key={current} card={card} onReview={handleReview} />

      {/* Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
        <button onClick={() => setCurrent(c => Math.max(0,c-1))} className="btn btn-secondary" disabled={current === 0}>
          <ChevronLeft size={17} /> Prev
        </button>
        <button onClick={() => setCurrent(0)} className="btn btn-ghost btn-sm" title="Restart" style={{ color: 'rgba(255,255,255,0.3)' }}>
          <RotateCcw size={15} />
        </button>
        <button onClick={() => setCurrent(c => Math.min(fc.cards.length-1, c+1))} className="btn btn-secondary" disabled={current === fc.cards.length-1}>
          Next <ChevronRight size={17} />
        </button>
      </div>

      {/* Card list */}
      <div style={{ marginTop: '3rem' }}>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, marginBottom: '0.875rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>All Cards</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {fc.cards.map((c, i) => (
            <button key={i} onClick={() => setCurrent(i)} style={{
              display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem',
              background: i === current ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)',
              border: '1px solid ' + (i === current ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.05)'),
              borderRadius: '10px', cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.15s'
            }}>
              <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '0.75rem', color: i === current ? '#818cf8' : 'rgba(255,255,255,0.2)', minWidth: '20px' }}>#{i+1}</span>
              <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 500, color: i === current ? '#f0f4ff' : 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.question}</span>
              {c.reviewCount > 0 && (
                <span style={{ fontSize: '0.68rem', color: 'var(--emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Zap size={10} fill="currentColor" /> done
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
