import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Upload, FileText, Trash2, Loader2, Search, X, FolderOpen } from 'lucide-react';
import { documentService } from '../services';
import toast from 'react-hot-toast';

const fmtSize = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1) + ' KB' : (b/1048576).toFixed(1) + ' MB';
const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);

  const handleFile = (f) => {
    if (f && f.type === 'application/pdf') { setFile(f); if (!title) setTitle(f.name.replace('.pdf','')); }
    else toast.error('Only PDF files are allowed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Select a PDF first');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('pdf', file);
      if (title) fd.append('title', title);
      await documentService.upload(fd);
      toast.success('Document uploaded!');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }} className="fade-in">
      <div className="glass-card scale-in" style={{ width: '100%', maxWidth: '480px', padding: '2rem', borderRadius: '24px', background: 'rgba(13,17,23,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.2rem', fontWeight: 700, color: '#f0f4ff' }}>Upload PDF</h2>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>Max 10MB · PDF only</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ borderRadius: '8px' }}><X size={17} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div
            style={{ border: '1.5px dashed ' + (drag ? '#6366f1' : 'rgba(255,255,255,0.12)'), borderRadius: '16px', padding: '2.25rem', textAlign: 'center', background: drag ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.02)', transition: 'all 0.2s', cursor: 'pointer', marginBottom: '1.25rem' }}
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => document.getElementById('pdf-file-input').click()}
          >
            <input id="pdf-file-input" type="file" accept=".pdf" style={{ display:'none' }} onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div>
                <div style={{ width: '48px', height: '48px', margin: '0 auto 0.75rem', borderRadius: '12px', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={22} color="#818cf8" />
                </div>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f0f4ff', marginBottom: '0.25rem' }}>{file.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{fmtSize(file.size)}</p>
              </div>
            ) : (
              <div>
                <div style={{ width: '48px', height: '48px', margin: '0 auto 0.875rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Upload size={20} color="rgba(255,255,255,0.3)" />
                </div>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.3rem' }}>Drop PDF here or click to browse</p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)' }}>Supports PDF up to 10MB</p>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label className="label">Document Title</label>
            <input className="input" placeholder="e.g. Machine Learning Basics" value={title} onChange={e => setTitle(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={loading || !file}>
              {loading ? <><div className="spinner" />Uploading...</> : <><Upload size={15} />Upload Document</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DocCard({ doc, onDelete }) {
  return (
    <Link to={'/documents/' + doc._id} style={{ textDecoration: 'none' }}>
      <div className="glass-card glass-card-lift" style={{ padding: '1.375rem', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}>
        {/* Top glow */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg,transparent,rgba(99,102,241,0.4),transparent)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.2))', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <FileText size={19} color="#818cf8" />
          </div>
          <button onClick={e => { e.preventDefault(); onDelete(doc._id); }} className="btn btn-ghost btn-sm" style={{ color: 'rgba(244,63,94,0.5)', padding: '0.25rem', borderRadius: '8px' }}>
            <Trash2 size={14} />
          </button>
        </div>

        <h3 style={{ fontWeight: 600, fontSize: '0.9rem', color: '#f0f4ff', marginBottom: '0.5rem', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {doc.title}
        </h3>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '0.875rem' }}>
          <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>{fmtSize(doc.fileSize)}</span>
          {doc.pageCount > 0 && <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>{doc.pageCount}p</span>}
          <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', padding: '0.2rem 0.5rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>{fmtDate(doc.createdAt)}</span>
        </div>

        {(doc.flashcardCount > 0 || doc.quizCount > 0) && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {doc.flashcardCount > 0 && <span className="badge" style={{ background: 'rgba(139,92,246,0.12)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.2)' }}>{doc.flashcardCount} set{doc.flashcardCount !== 1 ? 's' : ''}</span>}
            {doc.quizCount > 0 && <span className="badge" style={{ background: 'rgba(6,182,212,0.12)', color: '#67e8f9', border: '1px solid rgba(6,182,212,0.2)' }}>{doc.quizCount} quiz{doc.quizCount !== 1 ? 'zes' : ''}</span>}
          </div>
        )}
      </div>
    </Link>
  );
}

export default function DocumentsPage() {
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: () => documentService.getAll().then(r => r.data)
  });

  const handleDelete = async (id) => {
    if (!confirm('Delete this document and all related data?')) return;
    try {
      await documentService.delete(id);
      qc.invalidateQueries({ queryKey: ['documents'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Document deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const docs = data?.documents || [];
  const filtered = search ? docs.filter(d => d.title.toLowerCase().includes(search.toLowerCase())) : docs;

  return (
    <div className="page-container">
      <div className="page-header fade-up">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-subtitle">{docs.length} document{docs.length !== 1 ? 's' : ''} · Upload a PDF to start</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowUpload(true)}>
          <Upload size={16} /> Upload PDF
        </button>
      </div>

      <div style={{ position: 'relative', maxWidth: '360px', marginBottom: '1.75rem' }} className="fade-up">
        <Search size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
        <input className="input" placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
      </div>

      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: '1rem' }}>
          {[...Array(6)].map((_,i) => <div key={i} className="skeleton" style={{ height: '180px', borderRadius: '18px' }} />)}
        </div>
      ) : filtered.length ? (
        <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: '1rem' }}>
          {filtered.map(doc => <div key={doc._id} className="fade-up"><DocCard doc={doc} onDelete={handleDelete} /></div>)}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon float-anim">
            <FolderOpen size={28} color="rgba(99,102,241,0.4)" />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>
            {search ? 'No results found' : 'No documents yet'}
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.25)', marginBottom: '1.5rem' }}>
            {search ? 'Try a different search term' : 'Upload your first PDF to start learning with AI'}
          </p>
          {!search && <button className="btn btn-primary" onClick={() => setShowUpload(true)}><Upload size={16} />Upload PDF</button>}
        </div>
      )}

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onSuccess={() => { setShowUpload(false); qc.invalidateQueries({ queryKey: ['documents'] }); }} />}
    </div>
  );
}
