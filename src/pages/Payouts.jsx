import React, { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';
import { 
  BarChart, Users, ShieldCheck, Settings, 
  DollarSign, TrendingUp, CreditCard, Loader2 
} from 'lucide-react';

const Payouts = () => {
  const navigate = useNavigate();
  const { getToken, isLoaded: authLoaded } = useAuth();
  const { user, isLoaded: userLoaded } = useUser();
  
  const [stats, setStats] = useState({ totalRevenue: 0, pendingPayout: 0 });
  const [loading, setLoading] = useState(true);

  const isLoaded = authLoaded && userLoaded;

  useEffect(() => {
    const fetchPayoutData = async () => {
      if (!isLoaded || !user) return;

      try {
        setLoading(true);
        const token = await getToken();
        
        // Fetching the same stats you used for the main dashboard
        const res = await API.get('/courses/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setStats({
          totalRevenue: res.data.data?.totalRevenue || 0,
          pendingPayout: (res.data.data?.totalRevenue || 0) * 0.8 // Example: 80% payout logic
        });
      } catch (err) {
        console.error("Error fetching payout data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayoutData();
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
      
      {/* SIDEBAR (Matches StudentsView) */}
      <aside style={{ width: '260px', borderRight: '1px solid #1e293b', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Management</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SidebarItem icon={<BarChart size={18}/>} label="Analytics" onClick={() => navigate('/instructor-dashboard')} />
          <SidebarItem icon={<Users size={18}/>} label="Students" onClick={() => navigate('/instructor/students')} />
          <SidebarItem icon={<ShieldCheck size={18}/>} label="Payouts" active onClick={() => navigate('/instructor/payouts')} />
          <SidebarItem icon={<Settings size={18}/>} label="Settings" onClick={() => navigate('/instructor/settings')} />
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, padding: '40px 60px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Financial Overview</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Track your earnings and manage withdrawal methods.</p>
        </div>

        {/* STATS CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
          <StatCard icon={<DollarSign size={20} color="#10b981"/>} label="Total Revenue" value={`$${stats.totalRevenue}`} />
          <StatCard icon={<TrendingUp size={20} color="#f59e0b"/>} label="Pending Payout" value={`$${stats.pendingPayout.toFixed(2)}`} />
          <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <button style={{ backgroundColor: '#6366f1', color: 'white', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', border: 'none', cursor: 'pointer' }}>
               Link Bank Account
            </button>
          </div>
        </div>

        {/* TRANSACTIONS TABLE PLACEHOLDER */}
        <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '40px', textAlign: 'center' }}>
          <CreditCard size={40} color="#1e293b" style={{ margin: '0 auto 16px' }} />
          <div style={{ color: '#64748b', fontWeight: '600' }}>No transactions recorded yet.</div>
          <p style={{ color: '#475569', fontSize: '14px' }}>Your payment history will appear here once you start selling courses.</p>
        </div>
      </main>
    </div>
  );
};

// HELPER COMPONENTS
const SidebarItem = ({ icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    style={{ 
      display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', cursor: 'pointer',
      backgroundColor: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
      color: active ? '#818cf8' : '#94a3b8',
      fontWeight: active ? '700' : '500'
    }}
  >
    {icon} {label}
  </div>
);

const StatCard = ({ icon, label, value }) => (
  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#64748b', fontSize: '14px', fontWeight: '600' }}>
      {icon} {label}
    </div>
    <div style={{ fontSize: '32px', fontWeight: '800' }}>{value}</div>
  </div>
);

export default Payouts;