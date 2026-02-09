import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';
// ✅ ADDED 'User' to the imports to fix the crash
import { Search, Sparkles, Star, Github, Twitter, Linkedin, Mail, ArrowRight, BookOpen, ChevronDown, User } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Scroll to top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await API.get('/courses');
        const fetchedData = res.data.data || res.data || [];
        setCourses(Array.isArray(fetchedData) ? fetchedData : []);
      } catch (err) {
        console.error("❌ Error fetching courses:", err);
        setCourses([]); 
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const filteredCourses = (courses || []).filter(c => 
    c?.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const reviews = [
    { name: "Aryan Sharma", role: "MERN Intern", text: "Transformed my coding skills!", rating: 5 },
    { name: "Sneha Gupta", role: "UI/UX Student", text: "Cleanest UI I've found so far.", rating: 5 }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: 'white', fontFamily: 'Inter, sans-serif', overflowX: 'hidden' }}>
      
      {/* 1. HERO SECTION */}
      <section style={{ padding: '160px 20px 100px', textAlign: 'center', background: 'radial-gradient(circle at 50% -20%, #1e1b4b 0%, #020617 80%)' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', backgroundColor: '#6366f115', borderRadius: '100px', border: '1px solid #6366f130', marginBottom: '40px', fontSize: '14px', color: '#818cf8', fontWeight: '600' }}>
          <Sparkles size={16} /> Join 10,000+ Students Worldwide
        </div>
        <h1 style={{ fontSize: 'clamp(3rem, 10vw, 5.5rem)', fontWeight: '900', marginBottom: '30px' }}>
          Learn to Code <br />
          <span style={{ background: 'linear-gradient(to right, #6366f1, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Without Limits.</span>
        </h1>
        <div style={{ position: 'relative', maxWidth: '650px', margin: '60px auto' }}>
          <Search size={22} color="#6366f1" style={{ position: 'absolute', left: '25px', top: '22px' }} />
          <input 
            type="text" 
            placeholder="Search for courses..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            style={{ width: '100%', padding: '22px 25px 22px 70px', borderRadius: '25px', border: '1px solid #ffffff10', backgroundColor: '#0f172a80', color: 'white', fontSize: '1.1rem', outline: 'none', backdropFilter: 'blur(12px)' }} 
          />
        </div>
      </section>

      {/* 2. INVEST IN YOUR CAREER */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 120px', padding: '80px 50px', backgroundColor: 'rgba(15, 23, 42, 0.4)', borderRadius: '48px', border: '1px solid rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(20px)' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '60px' }}>Invest in your career</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px' }}>
          <div>
            <div style={{ color: '#6366f1', marginBottom: '24px' }}><BookOpen size={42} /></div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '16px' }}>Explore new skills</h3>
            <p style={{ color: '#94a3b8', lineHeight: '1.8' }}>Access 10,000+ courses in AI and tech from industry experts.</p>
          </div>
          <div>
            <div style={{ color: '#ec4899', marginBottom: '24px' }}><Sparkles size={42} /></div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '16px' }}>Earn credentials</h3>
            <p style={{ color: '#94a3b8', lineHeight: '1.8' }}>Earn digital certificates that boost your LinkedIn profile instantly.</p>
          </div>
          <div>
            <div style={{ color: '#10b981', marginBottom: '24px' }}><Star size={42} /></div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '16px' }}>Expert instruction</h3>
            <p style={{ color: '#94a3b8', lineHeight: '1.8' }}>Learn with detailed masterclasses designed for career growth.</p>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COURSES (PREMIUM DESIGN) */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px 140px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '800' }}>Featured Programs</h2>
          <button 
            onClick={() => navigate('/explore')}
            style={{ color: '#6366f1', background: 'none', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}
          >
            Browse All <ArrowRight size={20}/>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '40px' }}>
          {loading ? (
            <p style={{ color: '#94a3b8' }}>Loading courses...</p>
          ) : filteredCourses.map((course) => (
            <div 
              key={course._id} 
              onClick={() => navigate(`/course/${course._id}`)}
              style={{ 
                backgroundColor: '#0f172a', 
                borderRadius: '24px', 
                border: '1px solid #1e293b', 
                overflow: 'hidden',
                cursor: 'pointer',
                position: 'relative',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-10px)';
                e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(99, 102, 241, 0.3)'; // Purple glow
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* IMAGE HEADER */}
              <div style={{ height: '220px', overflow: 'hidden', position: 'relative' }}>
                <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} 
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'} // Zoom effect
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0f172a 0%, transparent 100%)' }} />
                
                {/* GLASSMORPHIC PRICE BADGE */}
                <div style={{ 
                    position: 'absolute', top: '15px', right: '15px', 
                    backgroundColor: 'rgba(16, 185, 129, 0.2)', backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    color: '#34d399', padding: '8px 16px', borderRadius: '12px', 
                    fontWeight: '800', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px'
                }}>
                    <Sparkles size={14} fill="#34d399" /> ${course.price}
                </div>

                {/* CATEGORY BADGE */}
                <span style={{ 
                    position: 'absolute', top: '15px', left: '15px', 
                    fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px',
                    backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '6px 12px', borderRadius: '20px', backdropFilter: 'blur(4px)'
                }}>
                    {course.category || 'Development'}
                </span>
              </div>
              
              {/* CONTENT */}
              <div style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '12px', lineHeight: '1.3', height: '60px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {course.title}
                </h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#94a3b8' }}>
                         <User size={14} /> Top Instructor
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#fbbf24' }}>
                         <Star size={14} fill="#fbbf24" /> 4.9
                    </div>
                </div>

                {/* PREMIUM BUTTON */}
                <button style={{ 
                    width: '100%', padding: '14px', borderRadius: '14px', 
                    background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)', 
                    color: 'white', border: 'none', fontWeight: '700', fontSize: '14px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)'
                }}>
                    View Details <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SUCCESS STORIES */}
      <section style={{ backgroundColor: '#0a0f1e', padding: '120px 20px', borderTop: '1px solid #1e293b' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '80px' }}>What our Students Say</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px' }}>
            {reviews.map((rev, i) => (
              <div key={i} style={{ backgroundColor: '#0f172a', padding: '45px', borderRadius: '35px', border: '1px solid #1e293b', textAlign: 'left' }}>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '25px' }}>
                  {[...Array(rev.rating)].map((_, i) => <Star key={i} size={18} fill="#6366f1" color="#6366f1" />)}
                </div>
                <p style={{ color: '#94a3b8', fontSize: '1.15rem', fontStyle: 'italic', marginBottom: '30px' }}>"{rev.text}"</p>
                <h4 style={{ fontWeight: '700' }}>{rev.name}</h4>
                <span style={{ color: '#6366f1', fontSize: '15px' }}>{rev.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section style={{ maxWidth: '900px', margin: '120px auto', padding: '0 20px' }}>
        <h2 style={{ fontSize: '2.8rem', fontWeight: '800', marginBottom: '60px', textAlign: 'center' }}>Frequently asked questions</h2>
        <div style={{ display: 'grid', gap: '20px' }}>
          {[
            { q: "Will I get a certificate upon completion?", a: "Yes! Every course on EduStream includes a verified digital certificate to boost your LinkedIn profile." },
            { q: "Can I access the courses on mobile?", a: "Absolutely. Our platform is fully responsive for all devices." },
            { q: "Lifetime access?", a: "Yes, once enrolled, you have access to course materials forever." }
          ].map((item, index) => (
            <details key={index} style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', padding: '25px', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.05)', cursor: 'pointer' }}>
              <summary style={{ fontWeight: '700', fontSize: '1.2rem', color: '#f8fafc', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {item.q} <ChevronDown size={20} color="#6366f1" />
              </summary>
              <p style={{ marginTop: '20px', color: '#94a3b8', lineHeight: '1.8' }}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer style={{ backgroundColor: '#020617', padding: '100px 20px 40px', borderTop: '1px solid #1e293b', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '25px' }}>
          <Twitter color="#94a3b8" /><Github color="#94a3b8" /><Linkedin color="#94a3b8" /><Mail color="#94a3b8" />
        </div>
        <p style={{ color: '#475569', marginTop: '30px' }}>© 2026 EduStream. Built with ❤️ for Developers.</p>
      </footer>
    </div>
  );
};

export default Home;