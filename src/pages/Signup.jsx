import React, { useState } from "react";
import { useSignUp } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import API from "../api/axiosInstance";
import { 
  User, GraduationCap, ShieldCheck, Loader2, Eye, EyeOff, 
  ArrowLeft, CheckCircle, Code, Zap 
} from "lucide-react";

const SignupPage = () => {
  const { isLoaded, signUp, setActive } = useSignUp(); 
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(""); 
  const [showPassword, setShowPassword] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate(); 

  const onSignUpPress = async (e) => {
    e.preventDefault();
    if (!isLoaded || !role) return alert("Please select a role first!");
    setIsLoading(true);

    try {
      await signUp.create({
        emailAddress,
        password,
        // Store role in unsafeMetadata so it's accessible immediately
        unsafeMetadata: { role: role } 
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err) {
      alert(err.errors?.[0]?.message || "Signup Error");
    } finally {
      setIsLoading(false);
    }
  };

  const onVerifyPress = async (e) => {
    e.preventDefault();
    if (!isLoaded) return;
    setIsLoading(true);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({ code });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        
        // --- VITAL FIX: Save role to localStorage for App.jsx Route Guards ---
        localStorage.setItem('userRole', role);

        // Sync to MongoDB
        await API.post('/user/register', { 
          name: emailAddress.split('@')[0], 
          email: emailAddress,
          clerkId: completeSignUp.createdUserId,
          role: role 
        });

        // Redirect to the smart dashboard route
        navigate("/dashboard"); 
      }
    } catch (err) {
      const errorMessage = err.errors?.[0]?.message || err.message || "";
      if (errorMessage.toLowerCase().includes("already verified")) {
          // Ensure role is set even if auto-redirecting
          localStorage.setItem('userRole', role);
          window.location.href = "/dashboard";
      } else {
          alert(errorMessage || "Invalid Code");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh', backgroundColor: '#020617', fontFamily: 'Inter, sans-serif', color: 'white' }}>
      
      {/* --- LEFT SIDE: CUSTOM FORM --- */}
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px', position: 'relative' }}>
        
        {/* Back Button */}
        <button onClick={() => navigate('/')} style={{ position: 'absolute', top: '40px', left: '40px', display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div style={{ maxWidth: '420px', width: '100%', margin: '0 auto' }}>
          
          {/* Header */}
          <div style={{ marginBottom: '30px' }}>
            <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Zap color="white" size={24} fill="white" />
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white', letterSpacing: '-1px', marginBottom: '10px' }}>
              {pendingVerification ? "Verify Email" : "Create Account"}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.5' }}>
              {pendingVerification ? "We sent a code to your email." : "Join EduStream to start your journey."}
            </p>
          </div>

          {!pendingVerification ? (
            <form onSubmit={onSignUpPress}>
              
              {/* Role Selection Cards */}
              <p style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', marginBottom: '12px' }}>I am a...</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                <button type="button" onClick={() => setRole('student')}
                  style={{ 
                    padding: '15px', borderRadius: '12px', 
                    backgroundColor: role === 'student' ? 'rgba(37, 99, 235, 0.1)' : '#0f172a', 
                    border: role === 'student' ? '2px solid #3b82f6' : '1px solid #1e293b', 
                    cursor: 'pointer', transition: '0.2s', color: 'white', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '8px'
                  }}
                >
                  <GraduationCap size={24} color={role === 'student' ? '#60a5fa' : '#64748b'} />
                  <span style={{ fontWeight: '600', fontSize: '14px', color: role === 'student' ? 'white' : '#94a3b8' }}>Student</span>
                </button>
                <button type="button" onClick={() => setRole('teacher')}
                  style={{ 
                    padding: '15px', borderRadius: '12px', 
                    backgroundColor: role === 'teacher' ? 'rgba(37, 99, 235, 0.1)' : '#0f172a', 
                    border: role === 'teacher' ? '2px solid #3b82f6' : '1px solid #1e293b', 
                    cursor: 'pointer', transition: '0.2s', color: 'white', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '8px'
                  }}
                >
                  <User size={24} color={role === 'teacher' ? '#60a5fa' : '#64748b'} />
                  <span style={{ fontWeight: '600', fontSize: '14px', color: role === 'teacher' ? 'white' : '#94a3b8' }}>Teacher</span>
                </button>
              </div>

              {/* Inputs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Email Address</label>
                    <input type="email" required onChange={(e) => setEmailAddress(e.target.value)} 
                        style={{ width: '100%', padding: '12px 16px', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', color: 'white', outline: 'none', fontSize: '14px' }}
                        placeholder="you@example.com"
                    />
                </div>
                
                <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Password</label>
                    <div style={{ position: 'relative' }}>
                        <input 
                            type={showPassword ? "text" : "password"} required onChange={(e) => setPassword(e.target.value)} 
                            style={{ width: '100%', padding: '12px 16px', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', color: 'white', outline: 'none', fontSize: '14px' }}
                            placeholder="••••••••"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>
              </div>
              
              <button type="submit" disabled={isLoading}
                style={{ width: '100%', marginTop: '30px', padding: '14px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '600', cursor: isLoading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', transition: '0.2s' }}
              >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Get Started"}
              </button>
            </form>
          ) : (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
               <div style={{ padding: '20px', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', textAlign: 'center', marginBottom: '20px' }}>
                  <ShieldCheck size={40} style={{ color: '#10b981', margin: '0 auto 10px' }} />
                  <p style={{ color: '#cbd5e1' }}>Please enter the verification code sent to <strong>{emailAddress}</strong></p>
               </div>

               <input value={code} placeholder="000000" required onChange={(e) => setCode(e.target.value)} 
                  style={{ width: '100%', padding: '14px', textAlign: 'center', fontSize: '24px', letterSpacing: '4px', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: 'white', marginBottom: '20px' }} 
               />
               
               <button onClick={onVerifyPress} disabled={isLoading}
                  style={{ width: '100%', padding: '14px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}
               >
                  {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Verify & Login"}
               </button>
            </div>
          )}

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Already have an account? </span>
            <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#6366f1', fontWeight: '600', cursor: 'pointer' }}>Sign in</button>
          </div>

        </div>
      </div>

      {/* --- RIGHT SIDE: VISUAL ART --- */}
      <div style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.4, backgroundImage: 'url("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #020617 0%, transparent 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #020617 0%, transparent 50%)' }} />

        <div style={{ position: 'relative', width: '400px', padding: '30px', background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.1)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', zIndex: 10 }}>
            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '60px', height: '60px', background: '#ec4899', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(236, 72, 153, 0.4)' }}>
                <Code color="white" size={30} />
            </div>
            <h3 style={{ color: 'white', fontSize: '20px', fontWeight: '700', marginBottom: '15px' }}>"Teaching made effortless."</h3>
            <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '25px' }}>
                I moved my entire curriculum to EduStream. The ability to create courses and track student progress in one place is unmatched.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#cbd5e1', backgroundImage: 'url("https://i.pravatar.cc/150?img=32")', backgroundSize: 'cover' }} />
                <div>
                    <p style={{ color: 'white', fontSize: '14px', fontWeight: '700', margin: 0 }}>Sarah Lin</p>
                    <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0 }}>Senior Instructor</p>
                </div>
            </div>
            <div style={{ marginTop: '30px', padding: '12px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                <CheckCircle size={16} color="#818cf8" />
                <span style={{ fontSize: '13px', color: '#818cf8', fontWeight: '600' }}>Joined by 10,000+ Educators</span>
            </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @media (max-width: 1000px) {
            div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
            div[style*="background-image"] { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default SignupPage;