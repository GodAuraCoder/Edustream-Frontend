import React, { useEffect, useState, useCallback } from 'react';
import { useUser, useClerk, useAuth } from "@clerk/clerk-react"; 
import { useNavigate } from 'react-router-dom';
import API from '../../api/axiosInstance.js'; 
import { 
  Layout, Search, Bell, Zap, Clock, Trophy, Target, BarChart3, Activity,
  BookOpen, Award
} from 'lucide-react';

const Dashboard = () => {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { getToken } = useAuth(); 
  const navigate = useNavigate();

  // --- States ---
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
  const [loading, setLoading] = useState(true);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [notes, setNotes] = useState(localStorage.getItem('savedNotes') || "");
  const [activities, setActivities] = useState([]);

  // --- Data Fetching ---
  const fetchDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token = await getToken();
      if (token) localStorage.setItem('token', token);

      const { data } = await API.get('/student/dashboard-data');
      
      if (data) {
        setUserRole(data.role);
        localStorage.setItem('userRole', data.role);
        setActivities(data.enrolledCourses || []);
        
        if (data.scratchpad) {
          setNotes(data.scratchpad);
          localStorage.setItem('savedNotes', data.scratchpad);
        }
      }
    } catch (error) {
      console.error("Dashboard Fetch Error:", error.message);
    } finally {
      setLoading(false);
    }
  }, [user, getToken]);

  useEffect(() => {
    if (isLoaded && user) {
      fetchDashboard();
    } else if (isLoaded && !user) {
      setLoading(false);
    }
  }, [isLoaded, user, fetchDashboard]);

  // --- Handlers ---
  const handleRoleSelection = async (selectedRole) => {
  if (!user) return;
  setLoading(true);
  try {
    const token = await getToken(); // Get the token
    await API.post('/user/register', payload, {
  headers: { Authorization: `Bearer ${token}` } // Now 'token' is used!
  }); 
    const payload = { 
      name: user.fullName || user.firstName, 
      email: user.primaryEmailAddress.emailAddress,
      clerkId: user.id,
      role: selectedRole
    };
    
    // Pass the token in the headers here
    await API.post('/user/register', payload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    setUserRole(selectedRole); 
    localStorage.setItem('userRole', selectedRole);
    fetchDashboard();
  } catch (error) {
    console.error("Registration Failed:", error.message);
  } finally {
    setLoading(false);
  }
};

  const syncNotesToCloud = async () => {
    try {
      const token = await getToken();
      await API.post('/student/save-notes', { notes }, {
        headers: { Authorization: `Bearer ${token}` }
      }); 
      alert("Cloud sync successful! ☁️");
    } catch (err) { 
      console.error("Sync Error:", err.message);
      alert("Sync failed.");
    }
  };

  if (!isLoaded || (loading && !userRole)) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '50px', height: '50px', border: '3px solid #6366f130', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!userRole) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '30px' }}>Choose your Role</h1>
          <div style={{ display: 'flex', gap: '20px' }}>
            <button onClick={() => handleRoleSelection('student')} style={{ padding: '30px 60px', borderRadius: '24px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>Student</button>
            <button onClick={() => handleRoleSelection('teacher')} style={{ padding: '30px 60px', borderRadius: '24px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>Instructor</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      
      {/* NAVBAR */}
      <nav style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Layout size={18} color="white" /></div>
            <span style={{ fontWeight: '800', fontSize: '1.1rem' }}>EduStream</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Search size={18} color="#94a3b8" /> <Bell size={18} color="#94a3b8" />
          <button onClick={() => { signOut(); localStorage.clear(); navigate('/'); }} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', cursor: 'pointer' }}>Sign Out</button>
        </div>
      </nav>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
        
        {userRole === 'teacher' && (
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '16px 24px', borderRadius: '20px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ margin: 0, fontWeight: '700', color: '#818cf8' }}>Looking for your created courses?</p>
              <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>Switch to the Management Center to edit content or view stats.</p>
            </div>
            <button onClick={() => navigate('/instructor-dashboard')} style={{ padding: '10px 20px', backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }}>
              Go to Instructor Mode →
            </button>
          </div>
        )}

        <header style={{ marginBottom: '40px' }}>
          <span style={{ fontSize: '12px', color: '#6366f1', fontWeight: '800', textTransform: 'uppercase' }}>Learning Dashboard</span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '8px' }}>Welcome back, {user?.firstName}!</h1>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
          <div style={{ gridColumn: 'span 8', padding: '48px', borderRadius: '32px', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '16px', zIndex: 1 }}>Continue Your Journey</h2>
            <button onClick={() => navigate('/explore')} style={{ alignSelf: 'flex-start', padding: '16px 32px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '16px', fontWeight: '700', cursor: 'pointer', zIndex: 1 }}>
              Browse All Courses
            </button>
          </div>

          <div style={{ gridColumn: 'span 4', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[ {i: Trophy, l: 'Status', v: 'Verified', c: '#f59e0b'}, {i: Clock, l: 'Uptime', v: '99.9%', c: '#6366f1'}, {i: Target, l: 'Modules', v: 'Active', c: '#10b981'}, {i: BarChart3, l: 'Users', v: 'Growth', c: '#ec4899'} ].map((s, idx) => (
                <div key={idx} style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '24px', textAlign: 'center' }}>
                    <s.i size={20} color={s.c} style={{ marginBottom: '8px' }} />
                    <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{s.l}</p>
                    <p style={{ fontSize: '15px', fontWeight: '800', margin: 0 }}>{s.v}</p>
                </div>
              ))}
          </div>

          <div style={{ gridColumn: 'span 12', padding: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                <Activity size={20} color="#6366f1" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Enrolled Courses</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {activities.length > 0 ? activities.map((course, i) => {
                const isCourseCompleted = localStorage.getItem(`course_completed_${course._id}`);
                return (
                  <div key={course._id || i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px' }}>
                      <div onClick={() => navigate(`/course/${course._id}`)} style={{ display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', flex: 1 }}>
                        <div style={{ padding: '8px', backgroundColor: isCourseCompleted ? '#10b98120' : '#6366f120', borderRadius: '8px' }}>
                            {isCourseCompleted ? <Trophy size={18} color="#10b981" /> : <BookOpen size={18} color="#6366f1" />}
                        </div>
                        <div>
                            <span style={{ fontSize: '14px', fontWeight: '600', display: 'block' }}>{course.title}</span>
                            <span style={{ fontSize: '11px', color: isCourseCompleted ? '#10b981' : '#94a3b8' }}>
                                {isCourseCompleted ? "Completed" : "In Progress"}
                            </span>
                        </div>
                      </div>
                      <button onClick={() => navigate(`/course/${course._id}`)} style={{ padding: '8px 16px', borderRadius: '8px', background: '#6366f1', color: 'white', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                        View Details
                      </button>
                  </div>
                );
              }) : <p style={{ color: '#64748b', fontSize: '14px' }}>No courses joined yet.</p>}
              </div>
          </div>
        </div>
      </main>

      {/* MODAL: NOTES */}
      {isNotesOpen && (
        <>
          <div onClick={() => setIsNotesOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 100 }} />
          <div style={{ position: 'fixed', top: 0, right: 0, width: '450px', height: '100vh', backgroundColor: '#020617', borderLeft: '1px solid rgba(255,255,255,0.1)', zIndex: 110, padding: '40px', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '20px' }}>EduStream Notes</h2>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Type notes here..." style={{ flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '20px', color: 'white', fontSize: '16px', outline: 'none' }} />
            <button onClick={syncNotesToCloud} style={{ marginTop: '30px', padding: '15px', backgroundColor: '#6366f1', color: 'white', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}>Sync to Cloud</button>
          </div>
        </>
      )}
    </div>
  );
}; 
    
export default Dashboard;