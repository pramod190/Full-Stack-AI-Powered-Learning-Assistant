import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Star, Trash2, ChevronRight, Layers } from 'lucide-react';
import { flashcardService } from '../services';
import toast from 'react-hot-toast';

function FlashcardCard({ fc, onDelete, onToggleFav }) {
  const navigate = useNavigate();
  const reviewed = fc.cards?.filter(c => c.reviewCount > 0).length || 0;
  const pct = fc.totalCards > 0 ? Math.round((reviewed / fc.totalCards) * 100) : 0;

  return (
    <div className="glass-card glass-card-lift" style={{ padding:'1.375rem', cursor:'pointer', position:'relative', overflow:'hidden' }}
      onClick={() => navigate('/flashcards/' + fc._id)}
    >
      <div style={{ position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(90deg,transparent,rgba(139,92,246,0.5),transparent)', pointerEvents:'none' }} />

      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1rem' }}>
        <div style={{ width:'42px', height:'42px', borderRadius:'11px', background:'linear-gradient(135deg,rgba(139,92,246,0.2),rgba(99,102,241,0.2))', border:'1px solid rgba(139,92,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <BookOpen size={19} color="#a78bfa" />
        </div>
        <div style={{ display:'flex', gap:'4px' }}>
          <button onClick={e => { e.stopPropagation(); onToggleFav(fc._id); }} className="btn btn-ghost btn-sm" style={{ color: fc.isFavourite ? '#f59e0b' : 'rgba(255,255,255,0.2)', padding:'0.25rem', borderRadius:'8px' }}>
            <Star size={14} fill={fc.isFavourite ? 'currentColor' : 'none'} />
          </button>
          <button onClick={e => { e.stopPropagation(); onDelete(fc._id); }} className="btn btn-ghost btn-sm" style={{ color:'rgba(244,63,94,0.45)', padding:'0.25rem', borderRadius:'8px' }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <h3 style={{ fontWeight:600, fontSize:'0.9rem', color:'#f0f4ff', marginBottom:'0.375rem', lineHeight:1.35 }}>{fc.setName}</h3>
      {fc.document && <p style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', marginBottom:'0.875rem' }}>{fc.document.title}</p>}

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.75rem' }}>
        <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.35)' }}>{fc.totalCards} cards · {reviewed} reviewed</span>
        <span style={{ fontSize:'0.72rem', fontWeight:700, color:'#a78bfa' }}>{pct}%</span>
      </div>

      <div className="progress-track" style={{ height:'3px', marginBottom:'0.875rem', background:'rgba(139,92,246,0.08)' }}>
        <div style={{ height:'100%', borderRadius:'100px', background:'linear-gradient(90deg,#8b5cf6,#a78bfa)', width:pct+'%', transition:'width 0.5s', boxShadow:'0 0 8px rgba(139,92,246,0.5)' }} />
      </div>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', gap:'0.375rem' }}>
          {fc.isFavourite && <span className="badge" style={{ background:'rgba(245,158,11,0.12)', color:'#fcd34d', border:'1px solid rgba(245,158,11,0.2)', fontSize:'0.68rem' }}>★ Saved</span>}
        </div>
        <ChevronRight size={14} color="rgba(255,255,255,0.2)" />
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['flashcards'],
    queryFn: () => flashcardService.getAll().then(r => r.data)
  });

  const handleDelete = async (id) => {
    if (!confirm('Delete this flashcard set?')) return;
    try {
      await flashcardService.delete(id);
      qc.invalidateQueries({ queryKey: ['flashcards'] });
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const toggleFav = async (id) => {
    try {
      await flashcardService.toggleFavourite(id);
      qc.invalidateQueries({ queryKey: ['flashcards'] });
    } catch { toast.error('Failed'); }
  };

  const sets = data?.flashcards || [];
  const favs = sets.filter(f => f.isFavourite);
  const totalCards = sets.reduce((a,f) => a + f.totalCards, 0);

  return (
    <div className="page-container">
      <div className="page-header fade-up">
        <div>
          <h1 className="page-title">Flashcards</h1>
          <p className="page-subtitle">{sets.length} set{sets.length!==1?'s':''} · {totalCards} total cards</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:'1rem' }}>
          {[...Array(4)].map((_,i) => <div key={i} className="skeleton" style={{ height:'200px', borderRadius:'18px' }} />)}
        </div>
      ) : sets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon float-anim" style={{ background:'linear-gradient(135deg,rgba(139,92,246,0.1),rgba(99,102,241,0.1))', border:'1px solid rgba(139,92,246,0.15)' }}>
            <BookOpen size={28} color="rgba(139,92,246,0.5)" />
          </div>
          <h3 style={{ fontSize:'1.05rem', fontWeight:600, color:'rgba(255,255,255,0.5)', marginBottom:'0.5rem' }}>No flashcard sets yet</h3>
          <p style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.25)', marginBottom:'1.5rem' }}>Upload a PDF and generate flashcards with AI</p>
          <Link to="/documents" className="btn btn-primary">Go to Documents</Link>
        </div>
      ) : (
        <>
          {favs.length > 0 && (
            <div style={{ marginBottom:'2rem' }}>
              <h2 style={{ fontSize:'0.75rem', fontWeight:700, color:'rgba(255,255,255,0.3)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:'0.875rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                <Star size={12} fill="#f59e0b" color="#f59e0b" /> Favourites
              </h2>
              <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:'0.875rem' }}>
                {favs.map(fc => <div key={fc._id} className="fade-up"><FlashcardCard fc={fc} onDelete={handleDelete} onToggleFav={toggleFav} /></div>)}
              </div>
            </div>
          )}
          <h2 style={{ fontSize:'0.75rem', fontWeight:700, color:'rgba(255,255,255,0.3)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:'0.875rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <Layers size={12} /> All Sets
          </h2>
          <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:'0.875rem' }}>
            {sets.map(fc => <div key={fc._id} className="fade-up"><FlashcardCard fc={fc} onDelete={handleDelete} onToggleFav={toggleFav} /></div>)}
          </div>
        </>
      )}
    </div>
  );
}
