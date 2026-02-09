import React, { useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Home, Award, CheckCircle, Share2 } from 'lucide-react';

const Certificate = () => {
  const certificateRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Data fetching with fallbacks
  const studentName = location.state?.studentName || "Godaura Coder";
  const courseName = location.state?.courseName || "Full Stack MERN for Beginners";
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  const [credentialID] = useState(() => "ES-" + Math.random().toString(36).substr(2, 9).toUpperCase());

  const handleDownload = async () => {
    const element = certificateRef.current;
    const canvas = await html2canvas(element, { 
        scale: 3, // High-res but balanced for file size
        useCORS: true, 
        backgroundColor: '#ffffff' 
    });
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`EduStream_Certificate_${studentName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#0f172a', 
      backgroundImage: 'radial-gradient(circle at top right, #1e293b, #0f172a)',
      color: 'white',
      padding: '40px 20px', 
      fontFamily: "'Inter', sans-serif" 
    }}>
      
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;800&family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;600;700&display=swap');
          
          .glass-card {
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            padding: 30px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          }

          .btn-secondary {
            background: #1e293b;
            color: #cbd5e1;
            border: 1px solid #334155;
            transition: all 0.3s ease;
          }

          .btn-secondary:hover {
            background: #334155;
            color: white;
            transform: translateY(-2px);
          }

          .btn-primary {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: white;
            border: none;
            transition: all 0.3s ease;
            box-shadow: 0 10px 15px -3px rgba(245, 158, 11, 0.3);
          }

          .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 20px 25px -5px rgba(245, 158, 11, 0.4);
          }
        `}
      </style>

      {/* TOP HERO SECTION */}
      <div style={{ maxWidth: '1123px', margin: '0 auto 40px', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#fbbf24', marginBottom: '8px' }}>
                <Award size={20} />
                <span style={{ fontWeight: '600', letterSpacing: '1px', fontSize: '14px', textTransform: 'uppercase' }}>Achievement Unlocked</span>
            </div>
            <h1 style={{ fontSize: '36px', fontWeight: '800', margin: 0, background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Congratulations, {studentName.split(' ')[0]}!
            </h1>
            <p style={{ color: '#94a3b8', marginTop: '8px', fontSize: '18px' }}>You have officially mastered {courseName}.</p>
        </div>

        <div style={{ display: 'flex', gap: '15px' }}>
            <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: '600' }}>
                <Home size={18} /> Dashboard
            </button>
            <button onClick={handleDownload} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', fontWeight: '700' }}>
                <Download size={18} /> Download Certificate
            </button>
        </div>
      </div>

      {/* CERTIFICATE DISPLAY AREA */}
      <div className="glass-card" style={{ maxWidth: '1200px', margin: '0 auto', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          
          {/* THE ACTUAL CERTIFICATE */}
          <div 
            ref={certificateRef}
            style={{
                width: '1123px', 
                height: '794px',
                minWidth: '1123px', 
                backgroundColor: '#fff',
                position: 'relative',
                color: '#1e293b',
                overflow: 'hidden',
                borderRadius: '4px'
            }}
          >
            {/* Background Layers */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                <div style={{ width: '100%', height: '100%', opacity: 0.05, backgroundImage: 'radial-gradient(#1e3a8a 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
                <div style={{ position: 'absolute', top: '40px', left: '40px', right: '40px', bottom: '40px', border: '4px solid #1e3a8a' }}>
                    <div style={{ position: 'absolute', inset: '6px', border: '2px solid #fbbf24' }}></div>
                </div>
                {/* Decorative Corners */}
                <div style={{ position: 'absolute', top: '36px', left: '36px', width: '24px', height: '24px', borderTop: '5px solid #1e3a8a', borderLeft: '5px solid #1e3a8a', background: '#fff' }} />
                <div style={{ position: 'absolute', top: '36px', right: '36px', width: '24px', height: '24px', borderTop: '5px solid #1e3a8a', borderRight: '5px solid #1e3a8a', background: '#fff' }} />
                <div style={{ position: 'absolute', bottom: '36px', left: '36px', width: '24px', height: '24px', borderBottom: '5px solid #1e3a8a', borderLeft: '5px solid #1e3a8a', background: '#fff' }} />
                <div style={{ position: 'absolute', bottom: '36px', right: '36px', width: '24px', height: '24px', borderBottom: '5px solid #1e3a8a', borderRight: '5px solid #1e3a8a', background: '#fff' }} />
                
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.03 }}>
                    <Award size={600} color="#1e3a8a" />
                </div>
            </div>

            {/* Content Layer */}
            <div style={{ position: 'absolute', inset: '60px', zIndex: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
                
                <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ width: '45px', height: '45px', background: '#1e3a8a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Award size={24} color="#fbbf24" />
                        </div>
                        <span style={{ fontFamily: "'Cinzel', serif", fontSize: '26px', fontWeight: '800', color: '#1e3a8a', letterSpacing: '4px' }}>EDUSTREAM</span>
                    </div>
                    <h1 style={{ fontFamily: "'Cinzel', serif", fontSize: '52px', color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '6px', fontWeight: '800' }}>
                        Certificate of Completion
                    </h1>
                    <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: '20px', color: '#64748b', marginTop: '15px' }}>
                        This official credential is to certify that
                    </p>
                </div>

                <div style={{ textAlign: 'center', width: '100%' }}>
                    <h2 style={{ fontFamily: "'Great Vibes', cursive", fontSize: '96px', color: '#b45309', margin: '0', lineHeight: 1 }}>
                        {studentName}
                    </h2>
                    <div style={{ width: '600px', height: '2px', background: 'linear-gradient(90deg, transparent, #cbd5e1, transparent)', margin: '15px auto 25px' }} />
                    <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '22px', color: '#334155', maxWidth: '800px', margin: '0 auto' }}>
                        Has successfully completed the comprehensive professional course 
                        <span style={{ fontSize: '30px', color: '#1e3a8a', fontWeight: '800', marginTop: '12px', display: 'block' }}>"{courseName}"</span>
                    </p>
                </div>

                <div style={{ width: '100%' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'end', width: '100%', marginBottom: '30px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', borderBottom: '2px solid #cbd5e1', paddingBottom: '8px', display: 'inline-block', minWidth: '180px' }}>{date}</p>
                            <p style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', color: '#64748b', marginTop: '10px', letterSpacing: '2px', fontWeight: '700' }}>DATE OF ISSUANCE</p>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <div style={{ width: '130px', height: '130px', background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)', borderRadius: '50%', border: '6px solid #fff', boxShadow: '0 15px 35px rgba(217, 119, 6, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: '105px', height: '105px', border: '2px dashed rgba(255,255,255,0.6)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CheckCircle size={55} color="white" strokeWidth={1.5} />
                                </div>
                            </div>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontFamily: "'Great Vibes', cursive", fontSize: '38px', color: '#1e293b', borderBottom: '2px solid #cbd5e1', paddingBottom: '0px', display: 'inline-block', minWidth: '180px', lineHeight: '0.9' }}>Angela Yu</p>
                            <p style={{ fontFamily: "'Cinzel', serif", fontSize: '11px', color: '#64748b', marginTop: '10px', letterSpacing: '2px', fontWeight: '700' }}>COURSE DIRECTOR</p>
                        </div>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace', opacity: 0.8 }}>
                        VERIFY THIS DOCUMENT AT EDUSTREAM.ORG/VERIFY/{credentialID} • RECOGNIZED WORLDWIDE
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div style={{ maxWidth: '1123px', margin: '30px auto 0', display: 'flex', justifyContent: 'center', gap: '20px' }}>
         <button style={{ background: 'none', border: 'none', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
            <Share2 size={16} /> Share Achievement on LinkedIn
         </button>
      </div>
    </div>
  );
};

export default Certificate;