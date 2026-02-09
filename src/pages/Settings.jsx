import React from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Users, ShieldCheck, Settings as SettingsIcon, 
  User, Mail, Lock, LogOut 
} from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#020617', color: 'white' }}>
      
      {/* SIDEBAR */}
      <aside style={{ width: '260px', borderRight: '1px solid #1e293b', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Management</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <SidebarItem icon={<BarChart size={18}/>} label="Analytics" onClick={() => navigate('/instructor-dashboard')} />
          <SidebarItem icon={<Users size={18}/>} label="Students" onClick={() => navigate('/instructor/students')} />
          <SidebarItem icon={<ShieldCheck size={18}/>} label="Payouts" onClick={() => navigate('/instructor/payouts')} />
          <SidebarItem icon={<SettingsIcon size={18}/>} label="Settings" active onClick={() => navigate('/instructor/settings')} />
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, padding: '40px 60px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Account Settings</h1>
          <p style={{ color: '#64748b', marginTop: '4px' }}>Manage your profile and platform preferences.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px' }}>
          
          {/* PROFILE SECTION */}
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={20} color="#6366f1"/> Profile Information
            </h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
              <img src={user?.imageUrl} alt="Profile" style={{ width: '80px', height: '80px', borderRadius: '50%', border: '2px solid #6366f1' }} />
              <div>
                <div style={{ fontWeight: '700', fontSize: '18px' }}>{user?.fullName}</div>
                <div style={{ color: '#64748b', fontSize: '14px' }}>Instructor Account</div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>EMAIL ADDRESS</label>
                <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Mail size={16}/> {user?.primaryEmailAddress?.emailAddress}
                </div>
              </div>
            </div>
          </div>

          {/* SECURITY & AUTH */}
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Lock size={20} color="#6366f1"/> Security
            </h3>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>Manage your password and account security via Clerk.</p>
            <button 
              onClick={() => signOut()}
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              <LogOut size={18}/> Sign Out of EduStream
            </button>
          </div>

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
      fontWeight: active ? '700' : '500'
    }}
  >
    {icon} {label}
  </div>
);

export default Settings;