import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Edit2, Trash2, Image as ImageIcon, Type, Heading1, 
  Quote, ArrowUp, ArrowDown, ExternalLink, Grid, 
  LayoutDashboard, FileText, Library, Settings, Search, 
  ChevronRight, Save, X, Eye, Activity, Database, Clock, UploadCloud, 
  ArrowLeft, Monitor, Smartphone, Tablet
} from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

const API_URL = 'https://greenbeltblog-v336.onrender.com/posts';

// --- SUB-COMPONENTS ---

const Sidebar = ({ currentView, setCurrentView, resetForm }) => (
  <div className="sidebar">
    <div className="brand-section">
      <h2>GreenBelt Studio</h2>
    </div>
    <div className="nav-links">
      <button className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentView('dashboard')}>
        <LayoutDashboard size={20} /> <span>Overview</span>
      </button>
      <button className={`nav-item ${currentView === 'editor' ? 'active' : ''}`} onClick={() => { resetForm(); setCurrentView('editor'); }}>
        <Plus size={20} /> <span>Write Post</span>
      </button>
      <button className={`nav-item ${currentView === 'archive' ? 'active' : ''}`} onClick={() => setCurrentView('archive')}>
        <Library size={20} /> <span>Archives</span>
      </button>
    </div>
  </div>
);

const DashboardView = ({ posts, CATEGORIES, CAT_COLORS, estimateStorage, setCurrentView, resetForm }) => {
  const catStats = CATEGORIES.map(cat => ({
    name: cat,
    count: posts.filter(p => p.category === cat).length,
    percentage: posts.length ? (posts.filter(p => p.category === cat).length / posts.length) * 100 : 0
  }));

  return (
    <div style={{ maxWidth: '1000px' }}>
      <div className="page-header">
        <h1>Command Center</h1>
        <div className="header-stats">
          <div>Live: <strong>{posts.filter(p => p.status === 'published').length}</strong></div>
          <div>Drafts: <strong>{posts.filter(p => p.status === 'draft').length}</strong></div>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card" style={{ gridColumn: 'span 2' }}>
          <span>Content Distribution</span>
          <div className="chart-container">
            {catStats.map(cat => (
              <div key={cat.name} className="chart-segment" style={{ width: `${cat.percentage}%`, background: CAT_COLORS[cat.name] || '#ccc' }} title={`${cat.name}: ${cat.count}`} />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
            {catStats.filter(c => c.count > 0).map(cat => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: CAT_COLORS[cat.name] }} />
                {cat.name} ({cat.count})
              </div>
            ))}
          </div>
        </div>
        <div className="metric-card">
          <span>Database Health</span>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: estimateStorage.percentage > 80 ? 'var(--danger)' : 'var(--success)', marginTop: '0.5rem' }}>
            {estimateStorage.percentage < 80 ? 'Optimized' : 'Warning'}
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>Capacity used: {estimateStorage.percentage.toFixed(1)}%</p>
        </div>
      </div>

      <div className="quick-action-grid">
        <div className="action-card" onClick={() => { resetForm(); setCurrentView('editor'); }}>
          <div style={{ padding: '1rem', background: '#eefef6', borderRadius: '50%' }}><Plus size={24} /></div>
          <h3>New Article</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>Unleash your creativity</p>
        </div>
        <div className="action-card" onClick={() => setCurrentView('archive')}>
          <div style={{ padding: '1rem', background: '#f5f7f5', borderRadius: '50%' }}><FileText size={24} /></div>
          <h3>Manage Archive</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>Refine existing stories</p>
        </div>
        <div className="action-card" onClick={() => window.open('https://greenbelthub.com', '_blank')}>
          <div style={{ padding: '1rem', background: '#fdf9ee', borderRadius: '50%' }}><Eye size={24} /></div>
          <h3>View Live Site</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>At greenbelthub.com</p>
        </div>
      </div>
    </div>
  );
};

const StudioPreview = ({ post, setCurrentView, editPost, resetForm }) => {
  const [deviceMap, setDeviceMap] = useState('desktop'); // desktop, tablet, mobile
  
  if (!post) return null;

  const containerStyle = {
    desktop: { width: '100%', maxWidth: '100%' },
    tablet: { width: '768px', margin: '0 auto', boxShadow: '0 0 50px rgba(0,0,0,0.1)' },
    mobile: { width: '375px', margin: '0 auto', boxShadow: '0 0 50px rgba(0,0,0,0.1)' }
  };

  return (
    <div className="studio-preview-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f0f2f0' }}>
      {/* Tool Header */}
      <div className="editor-sticky-header" style={{ borderBottom: '1px solid var(--gray-200)', background: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn-icon" onClick={() => setCurrentView('archive')} title="Back to Archive">
            <ArrowLeft size={20} />
          </button>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Studio Preview: {post.title}</h2>
        </div>
        
        {/* Device Toggles */}
        <div style={{ display: 'flex', background: '#f5f7f5', padding: '0.3rem', borderRadius: '12px', gap: '0.2rem' }}>
          <button className={`btn-icon ${deviceMap === 'mobile' ? 'active' : ''}`} style={{ background: deviceMap === 'mobile' ? 'white' : 'transparent', boxShadow: deviceMap === 'mobile' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none' }} onClick={() => setDeviceMap('mobile')}><Smartphone size={18}/></button>
          <button className={`btn-icon ${deviceMap === 'tablet' ? 'active' : ''}`} style={{ background: deviceMap === 'tablet' ? 'white' : 'transparent', boxShadow: deviceMap === 'tablet' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none' }} onClick={() => setDeviceMap('tablet')}><Tablet size={18}/></button>
          <button className={`btn-icon ${deviceMap === 'desktop' ? 'active' : ''}`} style={{ background: deviceMap === 'desktop' ? 'white' : 'transparent', boxShadow: deviceMap === 'desktop' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none' }} onClick={() => setDeviceMap('desktop')}><Monitor size={18}/></button>
        </div>

        <div style={{ display: 'flex', gap: '0.8rem' }}>
          <button className="btn btn-secondary" onClick={() => editPost(post)} style={{ borderRadius: '8px' }}>
            <Edit2 size={18} /> Edit Story
          </button>
          <button className="btn btn-primary" onClick={() => window.open(`https://greenbelthub.com/blog/${post.id}`, '_blank')} style={{ borderRadius: '8px' }}>
            <ExternalLink size={18} /> View Live
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '2rem 0', background: '#f0f2f0' }}>
        <div style={{ ...containerStyle[deviceMap], background: 'white', transition: 'width 0.3s ease, padding 0.3s ease', minHeight: '100%', position: 'relative' }}>
          {/* Post Header */}
          <div style={{ height: deviceMap === 'mobile' ? '300px' : '500px', width: '100%', position: 'relative', overflow: 'hidden' }}>
            <img src={post.cover_image || post.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '3rem 2rem', background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{post.category}</span>
              <h1 style={{ color: 'white', fontSize: deviceMap === 'mobile' ? '1.8rem' : '3.5rem', fontWeight: 700, margin: '0.8rem 0' }}>{post.title}</h1>
              <div style={{ display: 'flex', gap: '1.5rem', color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
                <span>{post.author}</span>
                <span>{new Date(post.created_at || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div style={{ padding: deviceMap === 'mobile' ? '2rem 1.5rem' : '4rem 6rem', maxWidth: '800px', margin: '0 auto' }}>
            {post.summary && (
              <p style={{ fontSize: '1.4rem', color: 'var(--gray-900)', fontWeight: 500, lineHeight: 1.6, fontStyle: 'italic', marginBottom: '3rem', borderLeft: '4px solid var(--primary)', paddingLeft: '1.5rem' }}>
                {post.summary}
              </p>
            )}

            <div className="article-preview-content">
              {(post.blocks || []).map(block => (
                <div key={block.id} style={{ marginBottom: '2.5rem' }}>
                  {block.type === 'heading' && <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1.5rem' }}>{block.value}</h2>}
                  {block.type === 'paragraph' && <p style={{ fontSize: '1.15rem', color: '#333', lineHeight: 1.8, marginBottom: '1.5rem' }}>{block.value}</p>}
                  {block.type === 'quote' && (
                    <blockquote style={{ padding: '2rem', background: '#f8faf9', borderLeft: '5px solid var(--accent)', borderRadius: '12px', margin: '3rem 0' }}>
                      <p style={{ fontSize: '1.5rem', fontStyle: 'italic', fontWeight: 600, color: 'var(--primary)', margin: 0 }}>"{block.value}"</p>
                    </blockquote>
                  )}
                  {block.type === 'image' && <img src={block.value} style={{ width: '100%', borderRadius: '16px', margin: '2rem 0' }} alt="" />}
                  {block.type === 'gallery' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', margin: '2rem 0' }}>
                      {(block.values || []).map((img, idx) => (
                        <img key={idx} src={img} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '12px' }} alt="" />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditorView = ({ 
  formData, handleInputChange, handleCoverImageChange, addBlock, updateBlock, 
  removeBlock, moveBlock, handleBlockImageChange, handleGalleryImagesChange, 
  removeGalleryImage, handleSubmit, isEditing, setCurrentView, CATEGORIES, calculateReadingTime, adjustTextareaHeight, setFormData, saving
}) => (
  <div className="editor-container">
    <div className="editor-sticky-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ margin: 0 }}>{isEditing ? 'Editing Post' : 'Writing Studio'}</h2>
        <div className={`badge badge-${formData.status}`} style={{ fontSize: '0.65rem' }}>{formData.status}</div>
      </div>
      <div style={{ display: 'flex', gap: '0.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--gray-600)', marginRight: '1rem' }}>
          <Clock size={16} /> Est. {calculateReadingTime()}m read
        </div>
        <button className="btn btn-secondary" style={{ padding: '0.6rem 1.2rem', borderRadius: '8px' }} onClick={() => setCurrentView('archive')} disabled={saving}><X size={18} /> Cancel</button>
        <button className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', borderRadius: '8px' }} onClick={handleSubmit} disabled={saving}>
          {saving ? <><Clock size={18} className="spin" /> Processing...</> : <><Save size={18} /> {isEditing ? 'Update' : 'Launch Post'}</>}
        </button>
      </div>
    </div>

    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <input 
        type="text" name="title" value={formData.title} onChange={handleInputChange} required 
        placeholder="Enter a magnetic title..." 
        style={{ fontSize: '2.5rem', fontWeight: 700, border: 'none', background: 'transparent', outline: 'none', width: '100%', marginBottom: '1rem', color: 'var(--primary)' }} 
      />
      
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', fontSize: '0.9rem', color: 'var(--gray-600)', borderBottom: '1px solid var(--gray-100)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', flex: 1, gap: '0.5rem', alignItems: 'center' }}>
          Author: <input type="text" name="author" value={formData.author} onChange={handleInputChange} style={{ border: 'none', background: '#f5f7f5', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.9rem' }} />
        </div>
        <div style={{ flex: 1 }}>
          Category: 
          <select name="category" value={formData.category} onChange={handleInputChange} style={{ border: 'none', background: 'transparent', fontWeight: 600, color: 'var(--primary)' }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ flex: 1 }}>
           Status: 
           <select name="status" value={formData.status} onChange={handleInputChange} style={{ border: 'none', background: 'transparent', fontWeight: 600 }}>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <textarea 
        name="summary" value={formData.summary} onChange={handleInputChange} 
        placeholder="Executive summary (SEO Meta)..." 
        style={{ border: 'none', color: 'var(--gray-600)', fontStyle: 'italic', fontSize: '1.1rem', background: 'transparent', width: '100%', marginBottom: '3rem', resize: 'none' }} 
      />

      <div className="form-group" style={{ marginBottom: '4rem' }}>
        <div className="cinematic-upload">
          {formData.cover_image ? (
            <div className="hero-preview-container">
              <img src={formData.cover_image} alt="Hero" />
              <button type="button" className="btn-icon" onClick={() => setFormData(p => ({...p, cover_image: ''}))} style={{ position: 'absolute', top: 15, right: 15, background: 'white', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}><X size={20}/></button>
            </div>
          ) : (
            <>
              <input type="file" accept="image/*" onChange={handleCoverImageChange} id="cover-upload" />
              <label htmlFor="cover-upload" className="upload-btn" style={{ padding: '1.5rem 3rem', background: 'var(--primary)', color: 'white' }}>
                <UploadCloud size={24} /> Upload Cinematic Hero
              </label>
              <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem', maxWidth: '300px' }}>High-resolution landscape visuals recommended for impact</p>
            </>
          )}
        </div>
      </div>

      <div className="blocks-container">
        {formData.blocks.map((block, index) => (
          <div key={block.id} className="block-item">
            <div className="block-header">
              <button type="button" className="btn-icon" onClick={() => moveBlock(index, 'up')} disabled={index === 0}><ArrowUp size={14} /></button>
              <button type="button" className="btn-icon" onClick={() => moveBlock(index, 'down')} disabled={index === formData.blocks.length - 1}><ArrowDown size={14} /></button>
              <button type="button" className="btn-icon delete" onClick={() => removeBlock(block.id)}><Trash2 size={14} /></button>
            </div>
            <div className="block-content" style={{ padding: 0 }}>
              {block.type === 'paragraph' && (
                <textarea 
                  className="auto-expand-textarea" 
                  value={block.value} 
                  onInput={adjustTextareaHeight}
                  onChange={(e) => updateBlock(block.id, e.target.value)} 
                  placeholder="Continue your story..." 
                />
              )}
              {block.type === 'heading' && (
                <input 
                  type="text" style={{ width: '100%', border: 'none', fontSize: '1.8rem', fontWeight: 700, color: 'var(--gray-900)' }} 
                  value={block.value} onChange={(e) => updateBlock(block.id, e.target.value)} 
                  placeholder="Section Title" 
                />
              )}
              {block.type === 'quote' && (
                <textarea 
                  className="auto-expand-textarea"
                  style={{ borderLeft: '4px solid var(--accent)', paddingLeft: '1.5rem', fontStyle: 'italic', color: 'var(--primary)' }}
                  value={block.value} onInput={adjustTextareaHeight}
                  onChange={(e) => updateBlock(block.id, e.target.value)} 
                  placeholder="Enter inspiring quote..." 
                />
              )}
              {block.type === 'image' && (
                 <div style={{ background: '#f8faf9', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
                   {block.value ? (
                     <div style={{ position: 'relative' }}>
                       <img src={block.value} style={{ width: '100%', borderRadius: '12px' }} />
                       <button type="button" className="btn-icon" style={{ position: 'absolute', top: 10, right: 10, background: 'white' }} onClick={() => updateBlock(block.id, '')}><X size={16}/></button>
                     </div>
                   ) : (
                     <>
                       <input type="file" accept="image/*" id={`file-${block.id}`} onChange={(e) => handleBlockImageChange(block.id, e)} />
                       <label htmlFor={`file-${block.id}`} className="upload-btn"><ImageIcon size={20} /> Attach Image</label>
                     </>
                   )}
                 </div>
              )}
              {block.type === 'gallery' && (
                <div style={{ background: '#f8faf9', borderRadius: '16px', padding: '2rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.8rem', marginBottom: '1.5rem' }}>
                    {(block.values || []).map((img, idx) => (
                      <div key={idx} style={{ position: 'relative' }}>
                        <img src={img} alt="" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                        <button type="button" onClick={() => removeGalleryImage(block.id, idx)} style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: 'white', borderRadius: '50%', width: 22, height: 22, border: 'none', fontSize: 12, cursor: 'pointer' }}>×</button>
                      </div>
                    ))}
                  </div>
                  <input type="file" multiple accept="image/*" id={`gallery-${block.id}`} onChange={(e) => handleGalleryImagesChange(block.id, e)} />
                  <label htmlFor={`gallery-${block.id}`} className="upload-btn"><Grid size={18} /> Add Images to Gallery</label>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="block-toolbar" style={{ border: 'none', background: '#f5f7f5', justifyContent: 'center', opacity: 0.8, marginTop: '5rem', padding: '1.5rem', borderRadius: '100px' }}>
        <button type="button" className="btn-block-type" style={{ padding: '0.6rem 1.2rem'}} onClick={() => addBlock('heading')}><Heading1 size={18}/> Heading</button>
        <button type="button" className="btn-block-type" style={{ padding: '0.6rem 1.2rem'}} onClick={() => addBlock('paragraph')}><Type size={18}/> Paragraph</button>
        <button type="button" className="btn-block-type" style={{ padding: '0.6rem 1.2rem'}} onClick={() => addBlock('gallery')}><Grid size={18}/> Gallery</button>
        <button type="button" className="btn-block-type" style={{ padding: '0.6rem 1.2rem'}} onClick={() => addBlock('quote')}><Quote size={18}/> Quote</button>
      </div>
    </div>
  </div>
);

const ArchiveView = ({ posts, searchTerm, setSearchTerm, editPost, deletePost, previewPostAction, loading }) => (
  <div className="archive-view" style={{ maxWidth: '1000px' }}>
    <div className="page-header">
      <h1>Archives</h1>
      <div style={{ position: 'relative' }}>
        <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-600)' }} />
        <input 
          type="text" placeholder="Filter articles..." value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          style={{ padding: '0.8rem 1rem 0.8rem 3rem', width: '300px', borderRadius: '50px', border: '1px solid var(--gray-200)' }} 
        />
      </div>
    </div>

    <div className="archive-list">
      {!loading && posts.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase())).map(post => (
        <div key={post.id} className="archive-row" onClick={() => editPost(post)} style={{ gridTemplateColumns: '80px 1fr 150px 120px 140px' }}>
          <img src={post.cover_image || post.image || 'https://via.placeholder.com/60'} className="row-thumb" style={{ borderRadius: '12px' }} />
          <div className="row-title">
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{post.title}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', margin: 0 }}>By {post.author}</p>
          </div>
          <div className="row-category" style={{ fontWeight: 600, fontSize: '0.9rem' }}>{post.category}</div>
          <div>
            <div className={`badge badge-${post.status}`} style={{ fontSize: '0.7rem' }}>{post.status}</div>
          </div>
          <div className="post-actions" onClick={e => e.stopPropagation()} style={{ justifyContent: 'flex-end' }}>
             <button onClick={() => previewPostAction(post)} className="btn-icon" style={{ background: 'white' }} title="Studio Preview"><Eye size={18} /></button>
             <button onClick={() => deletePost(post.id)} className="btn-icon delete" style={{ background: 'white' }}><Trash2 size={18} /></button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- MAIN DASHBOARD COMPONENT ---

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [activePreview, setActivePreview] = useState(null);
  
  const CATEGORIES = ["Environment", "Community", "Projects", "News", "Awards"];
  const CAT_COLORS = { Environment: '#1b4d3e', Community: '#40916c', Projects: '#95d5b2', News: '#ffb703', Awards: '#2d6a4f' };

  const [formData, setFormData] = useState({ 
    id: null, title: '', author: '', summary: '', cover_image: '', status: 'published', category: 'Environment', blocks: [] 
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data } = await axios.get(API_URL);
      setPosts(data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData((prev) => ({ ...prev, cover_image: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const adjustTextareaHeight = (e) => {
    e.target.style.height = 'inherit';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const calculateReadingTime = () => {
    const words = formData.blocks
      .filter(b => b.type === 'paragraph' || b.type === 'quote')
      .map(b => b.value)
      .join(' ')
      .split(/\s+/).length;
    return Math.ceil(words / 200) || 1;
  };

  const estimateStorage = () => {
    const jsonString = JSON.stringify(posts);
    const sizeInBytes = new Blob([jsonString]).size;
    const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
    return { sizeInMB, percentage: Math.min((sizeInMB / 1) * 100, 100) };
  };

  // Block Helpers
  const addBlock = (type) => {
    setFormData(prev => ({
      ...prev,
      blocks: [...prev.blocks, { id: Date.now().toString(), type, value: '', values: [] }]
    }));
  };

  const updateBlock = (id, value) => {
    setFormData(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === id ? { ...b, value } : b)
    }));
  };

  const removeBlock = (id) => {
    setFormData(prev => ({ ...prev, blocks: prev.blocks.filter(b => b.id !== id) }));
  };

  const moveBlock = (index, direction) => {
    const newBlocks = [...formData.blocks];
    if (direction === 'up' && index > 0) [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
    else if (direction === 'down' && index < newBlocks.length - 1) [newBlocks[index + 1], newBlocks[index]] = [newBlocks[index], newBlocks[index + 1]];
    setFormData(prev => ({ ...prev, blocks: newBlocks }));
  };

  const handleBlockImageChange = (id, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => updateBlock(id, reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImagesChange = (id, e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const base64Promises = files.map(file => new Promise(resolve => {
        const r = new FileReader();
        r.onloadend = () => resolve(r.result);
        r.readAsDataURL(file);
      }));
      Promise.all(base64Promises).then(results => {
        setFormData(prev => ({
          ...prev,
          blocks: prev.blocks.map(b => b.id === id ? { ...b, values: [...(b.values || []), ...results] } : b)
        }));
      });
    }
  };

  const removeGalleryImage = (blockId, imgIndex) => {
    setFormData(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === blockId ? { ...b, values: b.values.filter((_, i) => i !== imgIndex) } : b)
    }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    
    // Show loading state with SweetAlert
    Swal.fire({
      title: 'Transmitting Data...',
      text: 'Our server is processing your masterpiece.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const payload = { ...formData };
      if (isEditing) await axios.put(`${API_URL}/${formData.id}`, payload);
      else await axios.post(API_URL, payload);
      
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Your article is now live on the GreenBelt Journal.',
        confirmButtonColor: '#1b4d3e',
        timer: 3000
      });

      resetForm();
      fetchPosts();
      setCurrentView('archive');
    } catch (error) {
      console.error('Error saving post:', error);
      Swal.fire({
        icon: 'error',
        title: 'Launch Failed',
        text: 'The article could not be saved. This is usually due to image sizes exceeding the 1MB database limit.',
        confirmButtonColor: '#e63946'
      });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({ id: null, title: '', author: '', summary: '', cover_image: '', status: 'published', category: 'Environment', blocks: [] });
    setIsEditing(false);
  };

  const editPost = (post) => {
    setFormData({ ...post, cover_image: post.cover_image || post.image || '', blocks: post.blocks || [] });
    setIsEditing(true);
    setCurrentView('editor');
  };

  const previewPostAction = (post) => {
    setActivePreview(post);
    setCurrentView('preview');
  };

  const deletePost = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This masterpiece will be removed forever!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e63946',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchPosts();
        Swal.fire('Deleted!', 'The article has been removed.', 'success');
      } catch (error) {
        console.error('Error deleting post:', error);
        Swal.fire('Error', 'Failed to delete post.', 'error');
      }
    }
  };

  return (
    <div className="studio-layout">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        resetForm={resetForm} 
      />
      <main className="main-console">
        {currentView === 'dashboard' && (
          <DashboardView 
            posts={posts} 
            CATEGORIES={CATEGORIES} 
            CAT_COLORS={CAT_COLORS} 
            estimateStorage={estimateStorage()} 
            setCurrentView={setCurrentView} 
            resetForm={resetForm}
          />
        )}
        {currentView === 'editor' && (
          <EditorView 
            formData={formData} 
            handleInputChange={handleInputChange} 
            handleCoverImageChange={handleCoverImageChange} 
            addBlock={addBlock} 
            updateBlock={updateBlock} 
            removeBlock={removeBlock} 
            moveBlock={moveBlock} 
            handleBlockImageChange={handleBlockImageChange} 
            handleGalleryImagesChange={handleGalleryImagesChange} 
            removeGalleryImage={removeGalleryImage} 
            handleSubmit={handleSubmit} 
            isEditing={isEditing} 
            setCurrentView={setCurrentView} 
            CATEGORIES={CATEGORIES} 
            calculateReadingTime={calculateReadingTime} 
            adjustTextareaHeight={adjustTextareaHeight} 
            setFormData={setFormData}
            saving={saving}
          />
        )}
        {currentView === 'archive' && (
          <ArchiveView 
            posts={posts} 
            searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm} 
            editPost={editPost} 
            deletePost={deletePost} 
            previewPostAction={previewPostAction}
            loading={loading}
          />
        )}
        {currentView === 'preview' && (
          <StudioPreview 
            post={activePreview} 
            setCurrentView={setCurrentView} 
            editPost={editPost}
            resetForm={resetForm}
          />
        )}
      </main>
    </div>
  );
};

export default Dashboard;
