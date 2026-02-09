import React, { useEffect } from 'react';
import { SignIn, useUser } from "@clerk/clerk-react"; // Added useUser
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const { user, isLoaded } = useUser(); // Get user data from Clerk

  useEffect(() => {
    // Once the user logs in successfully:
    if (isLoaded && user) {
      // 1. Get the role from Clerk metadata (or your backend logic)
      // For now, we will check the 'role' in publicMetadata or default to student
      const role = user.publicMetadata.role || 'student'; 
      
      // 2. Save it so App.jsx can use it for Route Guards
      localStorage.setItem('userRole', role);
      
      // 3. Send them to the "Smart Redirect" route
      navigate('/dashboard');
    }
  }, [isLoaded, user, navigate]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      
      {/* BACKGROUND GLOW EFFECTS */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)', filter: 'blur(80px)' }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      {/* BACK BUTTON */}
      <button onClick={() => navigate('/')} style={{ position: 'absolute', top: '40px', left: '40px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '10px 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', zIndex: 10 }}>
        <ArrowLeft size={18} /> Back Home
      </button>

      {/* LOGIN CARD */}
      <div style={{ zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '10px' }}>
                Welcome Back
            </h1>
            <p style={{ color: '#94a3b8' }}>Continue your learning journey.</p>
        </div>

        <SignIn 
            appearance={{
                elements: {
                    card: "bg-transparent shadow-none",
                    headerTitle: "hidden",
                    headerSubtitle: "hidden",
                    formButtonPrimary: "bg-indigo-600 hover:bg-indigo-700 text-sm normal-case",
                    footerActionLink: "text-indigo-400 hover:text-indigo-300"
                }
            }} 
            signUpUrl="/signup" 
            forceRedirectUrl="/dashboard" // Ensures they go to our logic check
        />
      </div>
    </div>
  );
};

export default Login;