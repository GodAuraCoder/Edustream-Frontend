import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';
import { Search, User, Sparkles, Loader2, ArrowLeft, Filter, Clock, Star, AlertCircle } from 'lucide-react';

// --- MOCK DATA (Moved outside to keep code clean) ---
const FALLBACK_COURSES = [
  { _id: '1', title: 'Full Stack MERN Guide', category: 'Web Dev', price: 49, thumbnail: 'https://cdn.pixabay.com/photo/2019/10/09/07/28/coding-4536630_1280.jpg', instructor: { name: 'Dr. Angela' }, rating: 4.8 },
  { _id: '2', title: 'Python for Data Science', category: 'Data Science', price: 59, thumbnail: 'https://cdn.pixabay.com/photo/2018/05/08/08/44/artificial-intelligence-3382507_1280.jpg', instructor: { name: 'Andrew Ng' }, rating: 4.9 },
  { _id: '3', title: 'UI/UX Masterclass', category: 'Design', price: 39, thumbnail: 'https://cdn.pixabay.com/photo/2020/05/26/08/42/web-design-5221971_1280.jpg', instructor: { name: 'Gary Simon' }, rating: 4.7 },
  { _id: '4', title: 'Digital Marketing 101', category: 'Marketing', price: 29, thumbnail: 'https://cdn.pixabay.com/photo/2016/11/19/14/00/code-1839406_1280.jpg', instructor: { name: 'Seth Godin' }, rating: 4.6 },
];

const CATEGORIES = ["All", "Web Dev", "Data Science", "Design", "Marketing"];

// --- SUB-COMPONENT: Course Card ---
const CourseCard = ({ course, onClick }) => (
  <div className="course-card" onClick={onClick}>
    {/* Image Section */}
    <div style={{ height: '200px', overflow: 'hidden', position: 'relative' }}>
      <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} className="card-image" />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0f172a 0%, transparent 100%)' }} />
      
      {/* Floating Price Tag */}
      <div style={{ 
        position: 'absolute', top: '15px', right: '15px', 
        backgroundColor: 'rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(8px)',
        border: '1px solid rgba(16, 185, 129, 0.4)',
        color: '#34d399', padding: '6px 14px', borderRadius: '12px', 
        fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px'
      }}>
        <Sparkles size={12} fill="#34d399" /> ${course.price}
      </div>
    </div>
    
    {/* Content Section */}
    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '12px', color: '#818cf8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {course.category}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#fbbf24' }}>
          <Star size={12} fill="#fbbf24" /> {course.rating || '4.8'}
        </div>
      </div>

      <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '12px', lineHeight: '1.4', flex: 1, color: '#f8fafc' }}>
        {course.title}
      </h3>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#94a3b8', fontSize: '13px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={14} /> {course.instructor?.name || 'Top Instructor'}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14} /> 12h 30m</div>
      </div>

      <button className="view-btn">
        View Course Details
      </button>
    </div>
  </div>
);

// --- MAIN COMPONENT ---
const Explore = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const res = await API.get('/courses');
        const fetchedData = Array.isArray(res.data) ? res.data : (res.data.data || []);
        
        if (fetchedData.length > 0) {
            setCourses(fetchedData);
        } else {
            throw new Error("No data found");
        }
      } catch (err) {
        console.error("Fetch error, using fallback:", err);
        setError("Could not load live data. Showing demo courses.");
        setCourses(FALLBACK_COURSES);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Filter Logic
  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "All" || (course.category && course.category.includes(selectedCategory));
      return matchesSearch && matchesCategory;
    });
  }, [courses, searchTerm, selectedCategory]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: 'white', fontFamily: 'Inter, sans-serif' }}>
      
      {/* CSS Styles injected for hover effects (better performance than JS) */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        
        .course-card {
          background-color: #0f172a;
          border-radius: 24px;
          border: 1px solid #1e293b;
          overflow: hidden;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .course-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px -10px rgba(99, 102, 241, 0.3);
        }
        .course-card:hover .card-image {
          transform: scale(1.05);
        }
        .view-btn {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
          border: none;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
          transition: opacity 0.2s;
        }
        .view-btn:hover {
          opacity: 0.9;
        }
      `}</style>

      {/* HEADER */}
      <div style={{ padding: '40px', borderBottom: '1px solid #ffffff10', background: 'radial-gradient(circle at 50% -20%, #1e1b4b 0%, #020617 80%)' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '30px', fontSize: '14px', fontWeight: '600' }}>
            <ArrowLeft size={18} /> Back to Dashboard
        </button>
        
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <h1 style={{ fontSize: '3.5rem', fontWeight: '900', marginBottom: '15px', background: 'linear-gradient(to right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Find Your Next Skill
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginBottom: '40px' }}>
                Browse our premium catalog of industry-ready courses.
            </p>

            <div style={{ position: 'relative', maxWidth: '600px', margin: '0 auto' }}>
                <Search size={20} color={isSearchFocused ? "#6366f1" : "#94a3b8"} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', transition: 'color 0.3s' }} />
                <input 
                    type="text" 
                    placeholder="Search for Python, React, Design..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    style={{ 
                        width: '100%', 
                        padding: '16px 16px 16px 50px', 
                        borderRadius: '50px', 
                        border: `2px solid ${isSearchFocused ? '#6366f1' : '#ffffff10'}`, 
                        backgroundColor: 'rgba(255,255,255,0.05)', 
                        color: 'white', 
                        fontSize: '1rem', 
                        outline: 'none', 
                        backdropFilter: 'blur(10px)', 
                        transition: 'all 0.3s' 
                    }}
                />
            </div>
        </div>
      </div>

      {/* ERROR BANNER (If using fallback) */}
      {error && (
        <div style={{ maxWidth: '1200px', margin: '20px auto', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: '#f87171', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '14px' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* FILTER PILLS */}
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {CATEGORIES.map(cat => (
            <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{ 
                    padding: '10px 24px', 
                    borderRadius: '50px', 
                    border: selectedCategory === cat ? '1px solid #6366f1' : '1px solid #ffffff10',
                    backgroundColor: selectedCategory === cat ? '#6366f1' : 'rgba(255,255,255,0.03)',
                    color: selectedCategory === cat ? 'white' : '#94a3b8',
                    cursor: 'pointer', fontWeight: '600', transition: 'all 0.3s ease',
                    boxShadow: selectedCategory === cat ? '0 0 15px rgba(99, 102, 241, 0.5)' : 'none'
                }}
            >
                {cat}
            </button>
        ))}
      </div>

      {/* LOADING STATE */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px', color: '#6366f1' }}>
          <Loader2 className="animate-spin" size={40} />
        </div>
      )}

      {/* COURSE GRID */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 60px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' }}>
        
        {!loading && filteredCourses.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: '#64748b' }}>
                <Filter size={40} style={{ marginBottom: '20px', opacity: 0.5 }} />
                <p>No courses found matching "{searchTerm}".</p>
                <button 
                  onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
                  style={{ marginTop: '15px', background: 'none', border: '1px solid #64748b', color: '#94a3b8', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Clear Filters
                </button>
            </div>
        )}

        {filteredCourses.map((course) => (
            <CourseCard 
                key={course._id} 
                course={course} 
                onClick={() => navigate(`/course/${course._id}`)} 
            />
        ))}
      </div>
    </div>
  );
};

export default Explore;