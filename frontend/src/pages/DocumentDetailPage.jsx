import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Zap, BookOpen, Brain, Send, Sparkles, ChevronLeft, RotateCcw, Plus, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { documentService, aiService, flashcardService, quizService } from '../services';
import toast from 'react-hot-toast';

const TABS = [
  { id:'chat',       label:'AI Chat',    icon:MessageSquare, color:'#6366f1' },
  { id:'actions',    label:'AI Actions', icon:Zap,           color:'#f59e0b' },
  { id:'flashcards', label:'Flashcards', icon:BookOpen,      color:'#8b5cf6' },
  { id:'quizzes',    label:'Quizzes',    icon:Brain,         color:'#06b6d4' }
];

/* ── Chat ─────────────────────────────────────────── */
function ChatTab({ doc }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    aiService.getChatHistory(doc._id).then(r => { setMessages(r.data.messages || []); setReady(true); });
  }, [doc._id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role:'user', content:msg }]);
    setLoading(true);
    try {
      const { data } = await aiService.chat(doc._id, msg);
      setMessages(prev => [...prev, { role:'assistant', content:data.message }]);
    } catch (err) {
      toast.error(err.response?.data?.error || 'AI error');
      setMessages(prev => prev.slice(0,-1));
    } finally { setLoading(false); }
  };

  const clear = async () => {
    if (!confirm('Clear chat history?')) return;
    await aiService.clearChatHistory(doc._id);
    setMessages([]);
    toast.success('Chat cleared');
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'580px' }}>
      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'1.5rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
        {!ready ? (
          <div style={{ display:'flex', justifyContent:'center', padding:'2rem' }}><div className="spinner spinner-brand" /></div>
        ) : messages.length === 0 ? (
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1rem', color:'rgba(255,255,255,0.25)' }}>
            <div style={{ width:'56px', height:'56px', borderRadius:'16px', background:'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.15))', border:'1px solid rgba(99,102,241,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <MessageSquare size={24} color="rgba(99,102,241,0.5)" />
            </div>
            <div style={{ textAlign:'center' }}>
              <p style={{ fontWeight:600, fontSize:'0.9rem', marginBottom:'0.25rem' }}>Ask anything about this document</p>
              <p style={{ fontSize:'0.8rem' }}>The AI has read the full content and is ready to help.</p>
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} style={{ display:'flex', justifyContent: m.role==='user'?'flex-end':'flex-start', gap:'0.625rem' }}>
              {m.role === 'assistant' && (
                <div style={{ width:'28px', height:'28px', borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, alignSelf:'flex-start', marginTop:'2px', boxShadow:'0 2px 8px rgba(99,102,241,0.35)' }}>
                  <Sparkles size={13} color="white" />
                </div>
              )}
              <div style={{
                maxWidth:'75%', padding:'0.75rem 1rem',
                borderRadius: m.role==='user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: m.role==='user'
                  ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
                  : 'rgba(255,255,255,0.05)',
                border: m.role==='user' ? 'none' : '1px solid rgba(255,255,255,0.07)',
                fontSize:'0.875rem', lineHeight:1.65, color:'#f0f4ff',
                boxShadow: m.role==='user' ? '0 4px 14px rgba(99,102,241,0.3)' : 'none'
              }}>
                {m.role==='assistant'
                  ? <div className="prose" style={{ fontSize:'0.875rem' }}><ReactMarkdown>{m.content}</ReactMarkdown></div>
                  : m.content
                }
              </div>
            </div>
          ))
        )}
        {loading && (
          <div style={{ display:'flex', alignItems:'center', gap:'0.625rem' }}>
            <div style={{ width:'28px', height:'28px', borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 8px rgba(99,102,241,0.3)' }}>
              <Sparkles size={13} color="white" />
            </div>
            <div style={{ padding:'0.75rem 1rem', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'18px 18px 18px 4px', display:'flex', gap:'5px', alignItems:'center' }}>
              {[0,1,2].map(i => <div key={i} style={{ width:'6px', height:'6px', borderRadius:'50%', background:'rgba(99,102,241,0.6)', animation:'bounce3d 0.6s ease infinite', animationDelay: i*0.15+'s' }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', padding:'1rem 1.25rem', display:'flex', gap:'0.75rem', alignItems:'flex-end' }}>
        {messages.length > 0 && (
          <button onClick={clear} className="btn btn-ghost btn-sm" style={{ color:'rgba(255,255,255,0.25)', flexShrink:0, borderRadius:'10px' }}>
            <RotateCcw size={14} />
          </button>
        )}
        <textarea
          className="input"
          placeholder="Ask a question about this document..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          rows={1}
          style={{ resize:'none', flex:1, lineHeight:1.5 }}
        />
        <button onClick={send} className="btn btn-primary btn-sm" disabled={!input.trim() || loading} style={{ flexShrink:0, borderRadius:'10px', minWidth:'38px', justifyContent:'center' }}>
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}

/* ── Actions ─────────────────────────────────────── */
function ActionsTab({ doc }) {
  const [summary, setSummary] = useState(doc.summary || null);
  const [sumLoading, setSumLoading] = useState(false);
  const [concept, setConcept] = useState('');
  const [explanation, setExplanation] = useState(null);
  const [expLoading, setExpLoading] = useState(false);

  const genSummary = async () => {
    setSumLoading(true);
    try { const { data } = await aiService.generateSummary(doc._id); setSummary(data.summary); toast.success('Summary generated!'); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSumLoading(false); }
  };

  const explainConcept = async () => {
    if (!concept.trim()) return;
    setExpLoading(true); setExplanation(null);
    try { const { data } = await aiService.explainConcept(doc._id, concept); setExplanation(data.explanation); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setExpLoading(false); }
  };

  return (
    <div style={{ padding:'1.5rem', display:'flex', flexDirection:'column', gap:'2rem' }}>
      {/* Summary */}
      <div>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1rem', gap:'1rem' }}>
          <div>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:'#f0f4ff', marginBottom:'0.2rem' }}>Document Summary</h3>
            <p style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.3)' }}>AI-generated overview of the entire document</p>
          </div>
          <button onClick={genSummary} className="btn btn-primary btn-sm" disabled={sumLoading} style={{ flexShrink:0 }}>
            {sumLoading ? <><div className="spinner" />Generating...</> : <><Sparkles size={14} />{summary?'Regenerate':'Generate'}</>}
          </button>
        </div>
        {summary ? (
          <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', padding:'1.25rem' }}>
            <div className="prose"><ReactMarkdown>{summary}</ReactMarkdown></div>
          </div>
        ) : (
          <div style={{ border:'1.5px dashed rgba(255,255,255,0.08)', borderRadius:'14px', padding:'2.5rem', textAlign:'center', color:'rgba(255,255,255,0.2)' }}>
            <Sparkles size={26} style={{ margin:'0 auto 0.625rem', display:'block', opacity:0.4 }} />
            <p style={{ fontSize:'0.85rem' }}>Click Generate to create an AI-powered summary</p>
          </div>
        )}
      </div>

      {/* Concept explainer */}
      <div>
        <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:'#f0f4ff', marginBottom:'0.25rem' }}>Concept Explainer</h3>
        <p style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.3)', marginBottom:'1rem' }}>Get a detailed explanation of any term from the document</p>
        <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1rem' }}>
          <input className="input" placeholder="e.g. neural networks, photosynthesis..." value={concept} onChange={e => setConcept(e.target.value)} onKeyDown={e => e.key==='Enter' && explainConcept()} />
          <button onClick={explainConcept} className="btn btn-primary" disabled={!concept.trim() || expLoading} style={{ flexShrink:0 }}>
            {expLoading ? <Loader2 size={16} style={{ animation:'spin 0.6s linear infinite' }} /> : <Sparkles size={16} />}
            Explain
          </button>
        </div>
        {expLoading && (
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', color:'rgba(255,255,255,0.35)', padding:'1rem', fontSize:'0.85rem' }}>
            <div className="spinner spinner-brand" />Generating explanation...
          </div>
        )}
        {explanation && (
          <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', padding:'1.25rem' }}>
            <div className="prose"><ReactMarkdown>{explanation}</ReactMarkdown></div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Flashcards tab ──────────────────────────────── */
function FlashcardsTab({ doc }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['flashcards', doc._id],
    queryFn: () => flashcardService.getAll({ documentId:doc._id }).then(r => r.data)
  });

  const generate = async () => {
    setGenerating(true);
    try {
      await aiService.generateFlashcards(doc._id, count);
      qc.invalidateQueries({ queryKey:['flashcards', doc._id] });
      qc.invalidateQueries({ queryKey:['documents'] });
      toast.success('Flashcard set generated!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setGenerating(false); }
  };

  const sets = data?.flashcards || [];

  return (
    <div style={{ padding:'1.5rem' }}>
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.5rem', alignItems:'center' }}>
        <select className="input" value={count} onChange={e => setCount(Number(e.target.value))} style={{ width:'140px', cursor:'pointer' }}>
          {[5,10,15,20,25,30].map(n => <option key={n} value={n}>{n} cards</option>)}
        </select>
        <button onClick={generate} className="btn btn-primary" disabled={generating}>
          {generating ? <><div className="spinner" />Generating...</> : <><Plus size={15} />Generate Set</>}
        </button>
      </div>
      {sets.length ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {sets.map(fc => (
            <div key={fc._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.875rem 1rem', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', cursor:'pointer', transition:'all 0.15s' }}
              onClick={() => navigate('/flashcards/' + fc._id)}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor='rgba(139,92,246,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; }}
            >
              <div>
                <p style={{ fontWeight:600, fontSize:'0.875rem', color:'#f0f4ff' }}>{fc.setName}</p>
                <p style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.35)', marginTop:'2px' }}>{fc.totalCards} cards</p>
              </div>
              <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                {fc.isFavourite && <Star size={13} fill="#f59e0b" color="#f59e0b" />}
                <span className="btn btn-secondary btn-sm" style={{ fontSize:'0.75rem' }}>Study →</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign:'center', padding:'3rem', color:'rgba(255,255,255,0.25)' }}>
          <BookOpen size={32} style={{ margin:'0 auto 0.75rem', opacity:0.3 }} />
          <p style={{ fontSize:'0.85rem' }}>No flashcard sets yet. Generate one above!</p>
        </div>
      )}
    </div>
  );
}

/* ── Quizzes tab ─────────────────────────────────── */
function QuizzesTab({ doc }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['quizzes', doc._id],
    queryFn: () => quizService.getAll({ documentId:doc._id }).then(r => r.data)
  });

  const generate = async () => {
    setGenerating(true);
    try {
      const { data:res } = await aiService.generateQuiz(doc._id, count);
      qc.invalidateQueries({ queryKey:['quizzes', doc._id] });
      qc.invalidateQueries({ queryKey:['documents'] });
      toast.success('Quiz generated!');
      navigate('/quizzes/' + res.quiz._id + '/take');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setGenerating(false); }
  };

  const quizzes = data?.quizzes || [];

  return (
    <div style={{ padding:'1.5rem' }}>
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.5rem', alignItems:'center' }}>
        <select className="input" value={count} onChange={e => setCount(Number(e.target.value))} style={{ width:'160px', cursor:'pointer' }}>
          {[3,5,10,15,20].map(n => <option key={n} value={n}>{n} questions</option>)}
        </select>
        <button onClick={generate} className="btn btn-primary" disabled={generating}>
          {generating ? <><div className="spinner" />Generating...</> : <><Plus size={15} />Generate Quiz</>}
        </button>
      </div>
      {quizzes.length ? (
        <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
          {quizzes.map(quiz => (
            <div key={quiz._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.875rem 1rem', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px' }}>
              <div>
                <p style={{ fontWeight:600, fontSize:'0.875rem', color:'#f0f4ff' }}>{quiz.title}</p>
                <p style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.35)', marginTop:'2px' }}>
                  {quiz.totalQuestions}Q {quiz.isCompleted ? '· Score: ' + quiz.score + '%' : '· Not taken'}
                </p>
              </div>
              <button onClick={() => navigate(quiz.isCompleted ? '/quizzes/'+quiz._id+'/results' : '/quizzes/'+quiz._id+'/take')} className={'btn btn-sm ' + (quiz.isCompleted ? 'btn-secondary' : 'btn-primary')}>
                {quiz.isCompleted ? 'Results' : 'Take Quiz'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign:'center', padding:'3rem', color:'rgba(255,255,255,0.25)' }}>
          <Brain size={32} style={{ margin:'0 auto 0.75rem', opacity:0.3 }} />
          <p style={{ fontSize:'0.85rem' }}>No quizzes yet. Generate one above!</p>
        </div>
      )}
    </div>
  );
}

/* ── Main ────────────────────────────────────────── */
import { Star } from 'lucide-react';

export default function DocumentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('chat');

  const { data, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: () => documentService.getById(id).then(r => r.data)
  });

  if (isLoading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}>
      <div className="spinner spinner-brand" style={{ width:'36px', height:'36px', borderWidth:'3px' }} />
    </div>
  );
  if (!data?.document) return <div style={{ padding:'2rem', color:'rgba(255,255,255,0.4)' }}>Document not found</div>;

  const doc = data.document;
  const activeTab = TABS.find(t => t.id === tab);

  return (
    <div className="page-container">
      <button onClick={() => navigate('/documents')} className="btn btn-ghost btn-sm" style={{ marginBottom:'1.5rem', color:'rgba(255,255,255,0.35)' }}>
        <ChevronLeft size={16} /> Back to Documents
      </button>

      <div style={{ marginBottom:'1.75rem' }} className="fade-up">
        <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.75rem', fontWeight:700, color:'#f0f4ff', letterSpacing:'-0.03em' }}>{doc.title}</h1>
        <p style={{ color:'rgba(255,255,255,0.35)', fontSize:'0.85rem', marginTop:'0.3rem' }}>
          {doc.pageCount > 0 && doc.pageCount + ' pages · '}{doc.fileSizeFormatted || '—'}
        </p>
      </div>

      {/* Tab bar */}
      <div className="tab-bar fade-up" style={{ marginBottom:'0', borderRadius:'16px 16px 0 0', borderBottom:'none' }}>
        {TABS.map(({ id:tid, label, icon:Icon, color }) => (
          <button key={tid} onClick={() => setTab(tid)} className={'tab-btn' + (tab===tid ? ' active' : '')}>
            <Icon size={14} color={tab===tid ? 'white' : color} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="glass-card" style={{ borderRadius:'0 0 18px 18px', borderTop:'none', background:'rgba(13,17,23,0.7)' }}>
        {tab==='chat'       && <ChatTab doc={doc} />}
        {tab==='actions'    && <ActionsTab doc={doc} />}
        {tab==='flashcards' && <FlashcardsTab doc={doc} />}
        {tab==='quizzes'    && <QuizzesTab doc={doc} />}
      </div>
    </div>
  );
}
