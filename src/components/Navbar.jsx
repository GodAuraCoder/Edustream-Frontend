import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/clerk-react";
// Added PlusCircle and Globe to the imports below
import { BookOpen, LayoutDashboard, GraduationCap, PlusCircle, Globe } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();

  // --- FIX: Define userRole by grabbing it from localStorage ---
  const userRole = localStorage.getItem('userRole');

  const linkStyle = {
    cursor: 'pointer',
    fontWeight: '600',
    color: '#94a3b8',
    fontSize: '15px',
    transition: '0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const handleMouseEnter = (e) => (e.currentTarget.style.color = '#fff');
  const handleMouseLeave = (e) => (e.currentTarget.style.color = '#94a3b8');

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      width: '100%',
      padding: '12px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: 'rgba(2, 6, 23, 0.8)', 
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      fontFamily: 'Inter, sans-serif'
    }}>
      
      {/* MODERN BOOK LOGO */}
      <div 
        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} 
        onClick={() => navigate('/')}
      >
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <div style={{
            padding: '6px',
            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)'
          }}>
            <BookOpen size={20} color="white" />
          </div>
        </div>
        <h2 style={{ 
          fontSize: '22px', 
          fontWeight: '900', 
          margin: 0,
          letterSpacing: '-0.5px',
          background: 'linear-gradient(to right, #ffffff, #94a3b8)', 
          WebkitBackgroundClip: 'text', 
          WebkitTextFillColor: 'transparent' 
        }}>
          EduStream
        </h2>
      </div>

      {/* NAVIGATION LINKS & AUTH */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <span 
          style={linkStyle} 
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={() => navigate('/')}
        >
          Home
        </span>

        {/* ✅ SHOW ROLE-SPECIFIC LINKS IF LOGGED IN */}
        <SignedIn>
          {userRole === 'teacher' ? (
            // TEACHER ONLY LINKS
            <>
              <span 
                style={linkStyle} 
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() => navigate('/instructor-dashboard')}
              >
                <LayoutDashboard size={18} /> Management Center
              </span>
              <span 
                style={linkStyle} 
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() => navigate('/create-course')}
              >
                <PlusCircle size={18} /> New Course
              </span>
            </>
          ) : (
            // STUDENT ONLY LINKS
            <>
              <span 
                style={linkStyle} 
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() => navigate('/dashboard')}
              >
                <GraduationCap size={18} /> My Learning
              </span>
              <span 
                style={linkStyle} 
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() => navigate('/explore')}
              >
                <Globe size={18} /> Explore
              </span>
            </>
          )}

          {/* User Button with a little spacing */}
          <div style={{ display: 'flex', alignItems: 'center', borderLeft: '1px solid #334155', paddingLeft: '24px', marginLeft: '8px' }}>
            <UserButton afterSignOutUrl="/" />
          </div>
        </SignedIn>

        {/* SHOW GET STARTED IF LOGGED OUT */}
        <SignedOut>
          <SignInButton mode="modal">
            <button 
              style={{
                padding: '10px 24px',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                transition: '0.3s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Get Started
            </button>
          </SignInButton>
        </SignedOut>
      </div>
    </nav>
  );
};

export default Navbar;