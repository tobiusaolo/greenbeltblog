import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Image as ImageIcon, Type, Heading1, Quote, ArrowUp, ArrowDown, ExternalLink, Grid } from 'lucide-react';
import axios from 'axios';

const API_URL = 'https://greenbeltblog-v336.onrender.com/posts';

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Categories List
  const CATEGORIES = ["Environment", "Community", "Projects", "News", "Awards"];

  // Data Model
  const [formData, setFormData] = useState({ 
    id: null, 
    title: '', 
    author: '', 
    summary: '', 
    cover_image: '', 
    status: 'published',
    category: 'Environment',
    blocks: [] 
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
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, cover_image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Block Builder Functions
  const addBlock = (type) => {
    setFormData(prev => ({
      ...prev,
      blocks: [...prev.blocks, { id: Date.now().toString(), type, value: '', values: [] }]
    }));
  };

  const updateBlock = (id, value, values = null) => {
    setFormData(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => b.id === id ? { ...b, value, ...(values !== null ? { values } : {}) } : b)
    }));
  };

  const removeBlock = (id) => {
    setFormData(prev => ({
      ...prev,
      blocks: prev.blocks.filter(b => b.id !== id)
    }));
  };

  const moveBlock = (index, direction) => {
    const newBlocks = [...formData.blocks];
    if (direction === 'up' && index > 0) {
      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
    } else if (direction === 'down' && index < newBlocks.length - 1) {
      [newBlocks[index + 1], newBlocks[index]] = [newBlocks[index], newBlocks[index + 1]];
    }
    setFormData(prev => ({ ...prev, blocks: newBlocks }));
  };

  const handleBlockImageChange = (id, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateBlock(id, reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImagesChange = (id, e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const base64Promises = files.map(file => {
        return new Promise((resolve) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result);
          r.readAsDataURL(file);
        });
      });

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
    e.preventDefault();
    try {
      const payload = {
        title: formData.title,
        author: formData.author,
        summary: formData.summary,
        cover_image: formData.cover_image,
        status: formData.status,
        category: formData.category,
        blocks: formData.blocks
      };

      if (isEditing) {
        await axios.put(`${API_URL}/${formData.id}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }
      resetForm();
      fetchPosts();
    } catch (error) {
      console.error('Error saving post:', error);
      alert("Failed to save post. Did you exceed the Firebase 1MB limit for Base64 Images?");
    }
  };

  const resetForm = () => {
    setFormData({ id: null, title: '', author: '', summary: '', cover_image: '', status: 'published', category: 'Environment', blocks: [] });
    setIsEditing(false);
  };

  const editPost = (post) => {
    setFormData({
      id: post.id,
      title: post.title || '',
      author: post.author || '',
      summary: post.summary || '',
      cover_image: post.cover_image || post.image || '', // Backwards compatible with early tests
      status: post.status || 'published',
      category: post.category || 'Environment',
      blocks: post.blocks || [] 
    });
    setIsEditing(true);
  };

  const deletePost = async (id) => {
    if (window.confirm('Are you certain? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchPosts();
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>GreenBelt Admin Studio</h1>
      </header>

      <div className="admin-content">
        <div className="form-section">
          <h2>{isEditing ? 'Editing Document' : 'Initialize New Document'}</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            
            <div className="form-group">
              <label>Article Title</label>
              <input type="text" name="title" value={formData.title} onChange={handleInputChange} required placeholder="Post Title" />
            </div>
            
            <div className="form-group">
              <label>Author</label>
              <input type="text" name="author" value={formData.author} onChange={handleInputChange} required placeholder="e.g. John Doe" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Category</label>
                <select 
                  name="category" 
                  value={formData.category} 
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--gray-200)', fontFamily: 'var(--font-main)' }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Publication Status</label>
                <select 
                  name="status" 
                  value={formData.status} 
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--gray-200)', fontFamily: 'var(--font-main)' }}
                >
                  <option value="published">Published (Public)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Executive Summary (SEO Preview)</label>
              <textarea name="summary" rows="2" value={formData.summary} onChange={handleInputChange} required placeholder="A short magnetic summary of the post..." />
            </div>

            <div className="form-group">
              <label>Feature / Hero Image</label>
              <div className="image-upload">
                <input type="file" accept="image/*" onChange={handleCoverImageChange} id="cover-upload" />
                <label htmlFor="cover-upload" className="upload-btn">
                  <ImageIcon size={20} /> Browse Image
                </label>
                {formData.cover_image && <div className="img-preview"><img src={formData.cover_image} alt="Hero" /></div>}
              </div>
            </div>

            <hr style={{margin: '2rem 0', borderColor: 'var(--gray-200)', borderStyle: 'solid', borderWidth: '1px 0 0 0'}} />

            <h3 style={{marginBottom: '1rem', color: 'var(--primary)'}}>Article Content Blocks</h3>
            
            <div className="blocks-container">
              {formData.blocks.length === 0 && (
                <div style={{padding: '2rem', textAlign: 'center', background: 'var(--gray-100)', borderRadius: '8px', color: 'var(--gray-600)'}}>
                  No blocks added. Use the controls below to start writing.
                </div>
              )}
              {formData.blocks.map((block, index) => (
                <div key={block.id} className="block-item">
                  <div className="block-header">
                    <span className="block-type">{block.type}</span>
                    <div className="block-actions">
                      <button type="button" className="btn-icon" onClick={() => moveBlock(index, 'up')} disabled={index === 0}><ArrowUp size={16} /></button>
                      <button type="button" className="btn-icon" onClick={() => moveBlock(index, 'down')} disabled={index === formData.blocks.length - 1}><ArrowDown size={16} /></button>
                      <button type="button" className="btn-icon delete" onClick={() => removeBlock(block.id)}><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="block-content">
                    {block.type === 'paragraph' && (
                      <textarea rows="4" style={{width: '100%'}} value={block.value} onChange={(e) => updateBlock(block.id, e.target.value)} placeholder="Type paragraph content here..." />
                    )}
                    {block.type === 'heading' && (
                      <input type="text" style={{width: '100%', fontSize: '1.2rem', fontWeight: 'bold'}} value={block.value} onChange={(e) => updateBlock(block.id, e.target.value)} placeholder="Heading Text" />
                    )}
                    {block.type === 'quote' && (
                      <textarea rows="3" style={{width: '100%', fontStyle: 'italic', background: 'var(--gray-100)', padding: '1rem'}} value={block.value} onChange={(e) => updateBlock(block.id, e.target.value)} placeholder="Quote text..." />
                    )}
                    {block.type === 'image' && (
                      <div className="image-upload">
                        {block.value ? (
                          <div className="img-preview" style={{marginTop: 0, position: 'relative'}}>
                            <img src={block.value} alt="Block Attachment" />
                            <br/>
                            <button type="button" className="btn btn-secondary" style={{padding: '0.4rem 1rem', fontSize: '0.8rem', marginTop: '0.5rem'}} onClick={() => updateBlock(block.id, '')}>Clear Image</button>
                          </div>
                        ) : (
                          <>
                            <input type="file" accept="image/*" id={`file-${block.id}`} onChange={(e) => handleBlockImageChange(block.id, e)} />
                            <label htmlFor={`file-${block.id}`} className="upload-btn">
                              <ImageIcon size={20} /> Attach Image to Block
                            </label>
                          </>
                        )}
                      </div>
                    )}
                    {block.type === 'gallery' && (
                      <div className="gallery-builder">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                          {(block.values || []).map((img, idx) => (
                            <div key={idx} style={{ position: 'relative' }}>
                              <img src={img} alt="" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                              <button 
                                type="button" 
                                onClick={() => removeGalleryImage(block.id, idx)}
                                style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', fontSize: 12 }}
                              >×</button>
                            </div>
                          ))}
                        </div>
                        <input type="file" multiple accept="image/*" id={`gallery-${block.id}`} onChange={(e) => handleGalleryImagesChange(block.id, e)} />
                        <label htmlFor={`gallery-${block.id}`} className="upload-btn">
                          <Grid size={18} /> Add Images to Gallery
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="block-toolbar">
              <button type="button" className="btn-block-type" onClick={() => addBlock('heading')}><Heading1 size={18}/> Heading</button>
              <button type="button" className="btn-block-type" onClick={() => addBlock('paragraph')}><Type size={18}/> Paragraph</button>
              <button type="button" className="btn-block-type" onClick={() => addBlock('image')}><ImageIcon size={18}/> Image</button>
              <button type="button" className="btn-block-type" onClick={() => addBlock('gallery')}><Grid size={18}/> Gallery</button>
              <button type="button" className="btn-block-type" onClick={() => addBlock('quote')}><Quote size={18}/> Quote</button>
            </div>

            <div className="form-actions" style={{marginTop: '2rem'}}>
              <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
                {isEditing ? 'Save Changes' : 'Publish Article'}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-secondary" onClick={resetForm} style={{width: '100%'}}>
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="list-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2>Archive</h2>
            <input 
              type="text" 
              placeholder="Search posts..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '20px', border: '1px solid var(--gray-200)', fontSize: '0.9rem', width: '200px' }}
            />
          </div>
          {loading ? (
            <p>Loading database...</p>
          ) : posts.length === 0 ? (
             <p className="empty-state">Database is empty.</p>
          ) : (
            <div className="posts-list">
              {posts
                .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((post) => {
                 let thumb = post.cover_image || post.image; // Fallbacks
                 return (
                  <div key={post.id} className="post-card" style={{ borderLeft: post.status === 'draft' ? '4px solid var(--gray-600)' : '4px solid var(--primary)' }}>
                    {thumb ? <img src={thumb} alt={post.title} className="post-thumb" /> : <div className="post-thumb-placeholder"/>}
                    <div className="post-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <h3>{post.title}</h3>
                        {post.status === 'draft' && <span style={{ fontSize: '0.65rem', background: 'var(--gray-200)', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 700 }}>Draft</span>}
                      </div>
                      <p className="post-meta">{post.category} • {new Date(post.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="post-actions">
                      <a href={`http://localhost:5174/blog/${post.id}`} target="_blank" rel="noopener noreferrer" className="btn-icon" title="View Live"><ExternalLink size={18} /></a>
                      <button onClick={() => editPost(post)} className="btn-icon edit" title="Edit"><Edit2 size={18} /></button>
                      <button onClick={() => deletePost(post.id)} className="btn-icon delete" title="Delete"><Trash2 size={18} /></button>
                    </div>
                  </div>
                 )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
