import React, { useEffect, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import API from '../../api/axiosInstance';
import { 
  Plus, Users, BookOpen, DollarSign, 
  Loader2, LayoutGrid, Trash2, Edit3, 
  BarChart, Settings, ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const InstructorDashboard = () => {
  const navigate = useNavigate();
  const { user, getToken, isLoaded } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalRevenue: 0
  });

  // 1. Move fetch logic inside useEffect to fix dependency warning
    useEffect(() => {
  const fetchDashboardData = async () => {
    // 1. Wait until Clerk is actually finished loading
    if (!isLoaded) return; 

    // 2. If Clerk is loaded but there's no user, stop loading and get out
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const token = await getToken();
      
      const [statsRes, coursesRes] = await Promise.all([
        API.get('/courses/stats', { headers: { Authorization: `Bearer ${token}` } }),
        API.get('/courses', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      setStats(statsRes.data.data || { totalCourses: 0, totalStudents: 0, totalRevenue: 0 });
      setCourses(coursesRes.data.data.filter(c => c.teacher === user.id) || []);

    } catch (err) {
      console.error("Dashboard Fetch Error:", err.message);
    } finally {
      setLoading(false); // This finally stops the spinner!
    }
  };

  fetchDashboardData();
}, [isLoaded, user, getToken]); // Correct dependency array

const handleDelete = async (courseId) => {
  if (window.confirm("Are you sure you want to delete this course? This cannot be undone.")) {
    try {
      const token = await getToken();
      await API.delete(`/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Refresh the data so the course disappears from the screen
       window.location.reload();
      alert("Course removed.");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Could not delete course.");
    }
  }
};

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#020617' }}>
        <Loader2 className="animate-spin" color="#6366f1" size={40} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#020617', color: 'white' }}>
      
        {/* TEACHER SIDEBAR */}
    <aside style={{ width: '260px', borderRight: '1px solid #1e293b', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Management</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Analytics stays on this page */}
        <SidebarLink icon={<BarChart size={20}/>} label="Analytics" active path="/instructor-dashboard" />
    
        {/* These need paths to work! */}
        <SidebarLink icon={<Users size={20}/>} label="Students" path="/instructor/students" />
        <SidebarLink icon={<ShieldCheck size={20}/>} label="Payouts" path="/instructor/payouts" />
        <SidebarLink icon={<Settings size={20}/>} label="Settings" path="/instructor/settings" />
        </nav>
    </aside>

      {/* MAIN CONTENT AREA */}
      <main style={{ flex: 1, padding: '40px 60px' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: '900', letterSpacing: '-1px' }}>Instructor Control Center</h1>
            <p style={{ color: '#94a3b8', marginTop: '4px' }}>Welcome back. Here is what's happening with your courses.</p>
          </div>
          <button 
            onClick={() => navigate('/create-course')}
            style={{ padding: '14px 28px', backgroundColor: '#4f46e5', border: 'none', borderRadius: '14px', color: 'white', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.3)' }}
          >
            <Plus size={20} /> Create New Course
          </button>
        </div>

        {/* STATS ROW */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '48px' }}>
          <StatCard icon={<BookOpen color="#818cf8"/>} label="Active Courses" value={stats.totalCourses} />
          <StatCard icon={<Users color="#34d399"/>} label="Total Students" value={stats.totalStudents} />
          <StatCard icon={<DollarSign color="#fbbf24"/>} label="Total Revenue" value={`$${stats.totalRevenue}`} />
        </div>

        {/* COURSE LIST */}
        <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <LayoutGrid size={22} color="#6366f1" /> My Published Curriculum
        </h2>

        {courses.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
            {courses.map(course => (
              <CourseCard 
                key={course._id} 
                course={course} 
                onDelete={() => handleDelete(course._id)}
                onEdit={() => navigate(`/edit-course/${course._id}`)}
              />
            ))}
          </div>
        ) : (
          <div style={{ padding: '80px', textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '32px', border: '1px dashed #334155' }}>
            <p style={{ color: '#64748b', fontSize: '18px', marginBottom: '24px' }}>You haven't launched any courses yet.</p>
            <button onClick={() => navigate('/create-course')} style={{ color: '#6366f1', background: 'none', border: 'none', fontWeight: '700', cursor: 'pointer', fontSize: '16px' }}>
              Launch your first course now →
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

// --- HELPER COMPONENTS ---

const SidebarLink = ({ icon, label, active = false, path }) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => {
        if (path) {
          navigate(path); // This physically changes the URL
        }
      }}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        padding: '12px 16px', 
        borderRadius: '12px', 
        cursor: 'pointer',
        backgroundColor: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
        color: active ? '#818cf8' : '#94a3b8',
        fontWeight: active ? '700' : '500',
        transition: '0.2s'
      }}
    >
      {icon} {label}
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div style={{ padding: '28px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '20px' }}>
    <div style={{ width: '56px', height: '56px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', margin: 0 }}>{label}</p>
      <h3 style={{ fontSize: '28px', fontWeight: '800', margin: '4px 0 0 0' }}>{value}</h3>
    </div>
  </div>
);

const CourseCard = ({ course, onDelete, onEdit }) => (
  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', position: 'relative' }}>
    <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
    
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <span style={{ fontSize: '10px', textTransform: 'uppercase', color: '#6366f1', fontWeight: '800', letterSpacing: '1px', background: 'rgba(99, 102, 241, 0.1)', padding: '4px 8px', borderRadius: '6px' }}>
          {course.category}
        </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={onEdit} style={{ background: '#1e293b', border: 'none', padding: '8px', borderRadius: '8px', color: 'white', cursor: 'pointer' }}><Edit3 size={16}/></button>
          <button onClick={onDelete} style={{ background: '#7f1d1d', border: 'none', padding: '8px', borderRadius: '8px', color: '#fca5a5', cursor: 'pointer' }}><Trash2 size={16}/></button>
        </div>
      </div>
      
      <h4 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 16px 0', lineHeight: '1.4' }}>{course.title}</h4>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '14px' }}>
          <BookOpen size={16} /> {course.lessons?.length || 0} Lessons
        </div>
        <span style={{ fontWeight: '900', color: '#34d399', fontSize: '18px' }}>${course.price}</span>
      </div>
    </div>
  </div>
);

export default InstructorDashboard;