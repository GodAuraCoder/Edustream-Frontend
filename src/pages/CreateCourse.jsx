import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react'; // <--- 1. IMPORT CLERK
import API from '../api/axiosInstance';
import { 
  ArrowLeft, UploadCloud, Plus, Trash2, Video, 
  DollarSign, Layout, Save, Loader2, Layers 
} from 'lucide-react';

const CreateCourse = () => {
  const navigate = useNavigate();
  const { getToken } = useAuth(); // <--- 2. GET TOKEN FUNCTION
  const [loading, setLoading] = useState(false);

  // --- FORM STATE ---
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: '',
    thumbnail: '',
    category: 'Web Development'
  });

  // --- DYNAMIC MODULES STATE ---
  const [modules, setModules] = useState([
    { title: 'Introduction', videoUrl: '' }
  ]);

  // --- HANDLERS ---
  const handleChange = (e) => {
    setCourseData({ ...courseData, [e.target.name]: e.target.value });
  };

  const handleAddModule = () => {
    setModules([...modules, { title: '', videoUrl: '' }]);
  };

  const handleRemoveModule = (index) => {
    const newModules = [...modules];
    newModules.splice(index, 1);
    setModules(newModules);
  };

  const handleModuleChange = (index, field, value) => {
    const newModules = [...modules];
    newModules[index][field] = value;
    setModules(newModules);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!courseData.title || !courseData.description) return alert("Please fill in the basics.");
    
    setLoading(true);

    try {
      // 3. GENERATE THE TOKEN
      const token = await getToken();

      // Prepare the full payload
      const payload = {
        ...courseData,
        modules: modules // Now sending the array of lessons too!
      };
      
      // 4. SEND REQUEST WITH HEADERS
      const res = await API.post('/courses', payload, {
        headers: {
            'Authorization': `Bearer ${token}`, // <--- CRITICAL FIX
            'Content-Type': 'application/json'
        }
      });
      
      if (res.data || res.status === 200 || res.status === 201) {
        alert("Course Published Successfully! 🎉");
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      // Improved error message handling
      const errorMessage = err.response?.data?.message || err.message || "Failed to publish course.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', color: 'white', fontFamily: 'Inter, sans-serif', paddingBottom: '100px' }}>
      
      {/* HEADER BAR */}
      <div style={{ padding: '20px 40px', borderBottom: '1px solid #262626', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(10, 10, 10, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: '0.2s' }}>
                <ArrowLeft size={18} /> Exit
            </button>
            <div style={{ width: '1px', height: '24px', backgroundColor: '#333' }} />
            <h1 style={{ fontSize: '18px', fontWeight: '700', color: 'white' }}>Course Creation Studio</h1>
        </div>
        <button onClick={handleSubmit} disabled={loading} style={{ padding: '10px 24px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            Publish Course
        </button>
      </div>

      {/* MAIN GRID LAYOUT */}
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
        
        {/* --- LEFT COLUMN: CONTENT --- */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Basic Info Card */}
            <div style={{ padding: '30px', backgroundColor: '#111', borderRadius: '20px', border: '1px solid #222' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <Layout size={20} color="#3b82f6" />
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Course Basics</h3>
                </div>
                
                <label style={{ display: 'block', marginBottom: '8px', color: '#888', fontSize: '13px' }}>Course Title</label>
                <input 
                    type="text" 
                    name="title"
                    placeholder="e.g. Master ReactJS in 30 Days"
                    value={courseData.title}
                    onChange={handleChange}
                    style={{ width: '100%', padding: '14px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '10px', color: 'white', fontSize: '16px', marginBottom: '20px', outline: 'none' }}
                />

                <label style={{ display: 'block', marginBottom: '8px', color: '#888', fontSize: '13px' }}>Description</label>
                <textarea 
                    name="description"
                    rows={5}
                    placeholder="What will students learn in this course?"
                    value={courseData.description}
                    onChange={handleChange}
                    style={{ width: '100%', padding: '14px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '10px', color: 'white', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                />
            </div>

            {/* Curriculum Builder Card */}
            <div style={{ padding: '30px', backgroundColor: '#111', borderRadius: '20px', border: '1px solid #222' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Video size={20} color="#ec4899" />
                        <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Curriculum</h3>
                    </div>
                    <button onClick={handleAddModule} style={{ padding: '8px 14px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Plus size={14} /> Add Lesson
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {modules.map((module, index) => (
                        <div key={index} style={{ padding: '20px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '12px', display: 'flex', gap: '15px', alignItems: 'flex-start', animation: 'fadeIn 0.3s ease' }}>
                            <div style={{ width: '28px', height: '28px', backgroundColor: '#222', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#888', flexShrink: 0 }}>
                                {index + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                                <input 
                                    type="text" 
                                    placeholder="Lesson Title" 
                                    value={module.title}
                                    onChange={(e) => handleModuleChange(index, 'title', e.target.value)}
                                    style={{ width: '100%', padding: '8px 0', backgroundColor: 'transparent', border: 'none', borderBottom: '1px solid #333', color: 'white', fontSize: '15px', outline: 'none', marginBottom: '10px', fontWeight: '500' }}
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#111', padding: '8px 12px', borderRadius: '8px', border: '1px solid #222' }}>
                                    <Video size={14} color="#555" />
                                    <input 
                                        type="text" 
                                        placeholder="Paste Video URL (YouTube/MP4)" 
                                        value={module.videoUrl}
                                        onChange={(e) => handleModuleChange(index, 'videoUrl', e.target.value)}
                                        style={{ width: '100%', backgroundColor: 'transparent', border: 'none', color: '#ccc', fontSize: '13px', outline: 'none' }}
                                    />
                                </div>
                            </div>
                            {modules.length > 1 && (
                                <button onClick={() => handleRemoveModule(index)} style={{ padding: '8px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.6, marginTop: '5px' }}>
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

        </div>

        {/* --- RIGHT COLUMN: SETTINGS --- */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* THUMBNAIL SECTION */}
            <div style={{ padding: '30px', backgroundColor: '#111', borderRadius: '20px', border: '1px solid #222' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <UploadCloud size={20} color="#10b981" />
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Thumbnail</h3>
                </div>
                
                {/* Live Preview Area */}
                <div style={{ width: '100%', height: '180px', backgroundColor: '#0a0a0a', border: '2px dashed #333', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', marginBottom: '15px' }}>
                    {courseData.thumbnail ? (
                        <img 
                          src={courseData.thumbnail} 
                          alt="Preview" 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                          onError={(e) => {
                            e.target.onerror = null; 
                            e.target.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop"; 
                          }}
                        />
                    ) : (
                        <div style={{ textAlign: 'center', color: '#444' }}>
                            <UploadCloud size={30} style={{ marginBottom: '10px', opacity: 0.5 }} />
                            <p style={{ fontSize: '12px' }}>Preview appears here</p>
                        </div>
                    )}
                </div>
                
                <input 
                    type="text" 
                    name="thumbnail"
                    placeholder="https://image-url.com..."
                    value={courseData.thumbnail}
                    onChange={handleChange}
                    style={{ width: '100%', padding: '12px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '10px', color: 'white', fontSize: '13px', outline: 'none' }}
                />
            </div>

            {/* Price & Category */}
            <div style={{ padding: '30px', backgroundColor: '#111', borderRadius: '20px', border: '1px solid #222' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <DollarSign size={20} color="#fbbf24" />
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Settings</h3>
                </div>
                
                <label style={{ display: 'block', marginBottom: '8px', color: '#888', fontSize: '13px' }}>Price (USD)</label>
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#888', fontWeight: '600' }}>$</span>
                    <input 
                        type="number" 
                        name="price"
                        placeholder="0.00"
                        value={courseData.price}
                        onChange={handleChange}
                        style={{ width: '100%', padding: '14px 14px 14px 35px', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '10px', color: 'white', fontSize: '16px', outline: 'none' }}
                    />
                </div>

                <label style={{ display: 'block', marginBottom: '8px', color: '#888', fontSize: '13px' }}>Category</label>
                <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#0a0a0a', border: '1px solid #333', borderRadius: '12px', padding: '4px 12px' }}>
                    <Layers size={18} color="#555" style={{ marginRight: '10px' }} />
                    <select 
                        name="category" 
                        value={courseData.category}
                        onChange={handleChange}
                        style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', cursor: 'pointer', padding: '10px 0' }}
                    >
                        <option value="Web Development" style={{ backgroundColor: '#222' }}>Web Development</option>
                        <option value="Data Science" style={{ backgroundColor: '#222' }}>Data Science</option>
                        <option value="UI/UX" style={{ backgroundColor: '#222' }}>UI/UX Design</option>
                        <option value="Mobile App" style={{ backgroundColor: '#222' }}>Mobile App</option>
                        <option value="Other" style={{ backgroundColor: '#222' }}>Other</option>
                    </select>
                </div>
            </div>

        </div>

      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default CreateCourse;