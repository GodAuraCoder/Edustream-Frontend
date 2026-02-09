import React, { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';
import { 
  Users, Mail, Loader2, 
  BarChart, ShieldCheck, Settings, BookOpen 
} from 'lucide-react';

const StudentsView = () => {
  const navigate = useNavigate();
  const { getToken, isLoaded: authLoaded } = useAuth();
  const { user, isLoaded: userLoaded } = useUser();
  
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Combine Clerk loading states
  const isLoaded = authLoaded && userLoaded;

  useEffect(() => {
    const fetchStudents = async () => {
      // 1. Guard Clause: Don't fetch if Clerk isn't ready or user isn't logged in
      if (!isLoaded || !user) return;

      try {
        setLoading(true);
        const token = await getToken();
        
        // 2. Fetch from your backend bridge route
        const res = await API.get('/courses/enrolled-students', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Ensure we handle data nested in the "data" key if that's how your API returns it
        setStudents(res.data.data || res.data || []);
      } catch (err) {
        console.error("Error fetching students:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
    // 3. Dependencies ensure this re-runs once Clerk finishes loading
  }, [getToken, isLoaded, user]);

  if (!isLoaded || loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#020617' }}>
        <Loader2 className="animate-spin" color="#6366f1" size={40} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#020617', color: 'white' }}>
      
      {/* SIDEBAR */}
      <aside style={{ width: '260px', borderRight: '1px solid #1e293b', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Management</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SidebarItem icon={<BarChart size={18}/>} label="Analytics" onClick={() => navigate('/instructor-dashboard')} />
          <SidebarItem icon={<Users size={18}/>} label="Students" active onClick={() => navigate('/instructor/students')} />
          <SidebarItem icon={<ShieldCheck size={18}/>} label="Payouts" onClick={() => navigate('/instructor/payouts')} />
          <SidebarItem icon={<Settings size={18}/>} label="Settings" onClick={() => navigate('/instructor/settings')} />
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, padding: '40px 60px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Student Management</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Analyze your student demographics and enrollment data.</p>
        </div>
        
        <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: 'rgba(255,255,255,0.03)', color: '#64748b', fontSize: '12px', fontWeight: '700' }}>
              <tr>
                <th style={{ padding: '16px 24px' }}>Student Details</th>
                <th style={{ padding: '16px 24px' }}>Email Address</th>
                <th style={{ padding: '16px 24px' }}>Course Title</th>
              </tr>
            </thead>
            <tbody>
              {students.length > 0 ? students.map((s, idx) => (
                <tr key={idx} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                  <td style={{ padding: '20px 24px', fontWeight: '600' }}>{s.name}</td>
                  <td style={{ padding: '20px 24px', color: '#94a3b8' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Mail size={14} /> {s.email}
                    </div>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <span style={{ 
                      backgroundColor: 'rgba(99, 102, 241, 0.1)', 
                      color: '#818cf8', 
                      padding: '6px 12px', 
                      borderRadius: '8px', 
                      fontSize: '12px', 
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      width: 'fit-content'
                    }}>
                      <BookOpen size={14} /> {s.courseTitle}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="3" style={{ padding: '60px', textAlign: 'center' }}>
                    <Users size={40} color="#1e293b" style={{ margin: '0 auto 16px' }} />
                    <div style={{ color: '#64748b', fontWeight: '600' }}>No students enrolled yet.</div>
                    <div style={{ color: '#475569', fontSize: '14px' }}>Keep building courses to attract learners!</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    style={{ 
      display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', cursor: 'pointer',
      backgroundColor: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
      color: active ? '#818cf8' : '#94a3b8',
      fontWeight: active ? '700' : '500',
      transition: 'all 0.2s ease'
    }}
    onMouseEnter={(e) => !active && (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)')}
    onMouseLeave={(e) => !active && (e.currentTarget.style.backgroundColor = 'transparent')}
  >
    {icon} {label}
  </div>
);

export default StudentsView;