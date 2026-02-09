import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react'; 
import API from '../api/axiosInstance';
import { 
  PlayCircle, Clock, Award, ChevronRight, ArrowLeft, CheckCircle, 
  Code, BookOpen, Play, Lock, ShoppingCart, ShieldCheck, Loader2,
  Bot, Lightbulb, Rocket, BrainCircuit, MessageSquare, Sparkles, ChevronDown, Terminal,
  Maximize2 
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- AI KNOWLEDGE BASE ---
const KNOWLEDGE_BASE = {
  default: {
    facts: ["Consistently coding for 30 mins a day is better than 10 hours once a week.", "The best way to learn is to build something that breaks."],
    challenges: ["Write a function that calculates the factorial of a number.", "Create a loop that prints the Fibonacci sequence."],
    career: "Full Stack Developers are currently the #1 most in-demand role in tech."
  },
  "Introduction & Setup": {
    facts: ["Netflix, Uber, and Instagram all use parts of the MERN stack architecture.", "Setting up your environment correctly saves 50% of debugging time later."],
    challenges: ["Install Node.js and run 'node -v' in your terminal.", "Create a 'package.json' file manually without using npm init."],
    career: "Junior Devs start at $60k, but knowing Environment Config can bump that to $75k."
  }
};

const LANGUAGES = {
    javascript: { name: "JavaScript (Node.js)", version: "18.15.0", snippet: `// JavaScript\nconsole.log("Hello EduStream Developers!");\n\nfunction greet(name) {\n  return \`Welcome, \${name}!\`;\n}\n\nconsole.log(greet("Student"));\n` },
    python: { name: "Python 3", version: "3.10.0", snippet: `# Python 3\ndef greet(name):\n    return f"Hello, {name} from Python!"\n\nprint(greet("EduStream Student"))\n` },
    cpp: { name: "C++ (GCC)", version: "10.2.0", snippet: `// C++\n#include <iostream>\n#include <string>\n\nint main() {\n    std::string name = "EduStream";\n    std::cout << "Hello from C++ and " << name << "!" << std::endl;\n    return 0;\n}` },
    java: { name: "Java", version: "15.0.2", snippet: `// Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from a Java class!");\n    }\n}` },
    html: { 
        name: "HTML5 + Bootstrap 5", 
        version: "5.3", 
        snippet: `\n<div class="container text-center mt-5">\n  <div class="card shadow-lg p-5 border-0" style="background: linear-gradient(to right, #1e1b4b, #312e81); color: white;">\n    <h1 class="display-4 fw-bold">Hello EduStream! 🚀</h1>\n    <p class="lead opacity-75">This is your live workspace.</p>\n    <button class="btn btn-lg btn-light mt-3" onclick="alert('Great job! Your code works.')">Test Button</button>\n  </div>\n</div>\n\n<style>\n  body { background: #020617; }\n</style>` 
    }
};

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { user: clerkUser, isLoaded: userLoaded } = useUser();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [activeTab, setActiveTab] = useState('curriculum');
  const [activeLessonIndex, setActiveLessonIndex] = useState(0); 
  const [codeOutput, setCodeOutput] = useState("");
  
  const [selectedLang, setSelectedLang] = useState('javascript');
  const [userCode, setUserCode] = useState(LANGUAGES['javascript'].snippet);
  const [isRunning, setIsRunning] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const [aiThinking, setAiThinking] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [userQuestion, setUserQuestion] = useState("");
  const aiSectionRef = useRef(null);

  const lessonList = ["Introduction & Setup", "Understanding Components", "State & Props", "Hooks Deep Dive", "API Integration", "Final Project Build"];
  const progressPercent = isCompleted ? 100 : Math.round(((activeLessonIndex + 1) / lessonList.length) * 100);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!userLoaded || !clerkUser || !id) return;
      setLoading(true);
      try {
        const token = await getToken();
        const res = await API.get(`/courses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const courseData = (res.data.data || res.data);
        setCourse(courseData);

        const enrolled = courseData.enrolledStudents?.some(
          (s) => s.studentId === clerkUser.id || s.userRef === clerkUser.id
        );
        
        setIsEnrolled(enrolled || false);

        if (localStorage.getItem(`course_completed_${id}`)) setIsCompleted(true);
      } catch (err) {
        console.error("Error fetching course:", err);
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id, userLoaded, clerkUser, getToken]);

  useEffect(() => {
    if (selectedLang === 'html') {
        const htmlTemplate = `<!DOCTYPE html><html><head><link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet"><style>body { background-color: #020617; color: white; padding: 20px; font-family: 'Inter', sans-serif; }</style></head><body>${userCode}</body></html>`;
        setCodeOutput(htmlTemplate);
    }
  }, [selectedLang, userCode]);

  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      const token = await getToken();
      await API.post(`/courses/${id}/enroll`, 
        { amountPaid: course?.price || 0 }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      alert("Purchase Successful! Welcome to the course. 🎓");
      setIsEnrolled(true);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      if (errorMessage === "Already enrolled") {
          setIsEnrolled(true); 
      } else {
          alert(`Backend Error: ${errorMessage}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMarkComplete = () => {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    localStorage.setItem(`course_completed_${id}`, 'true');
    setIsCompleted(true);
  };

  const runCode = async () => {
    setIsRunning(true);
    if (selectedLang === 'html') {
        setIsRunning(false);
        return;
    }
    setCodeOutput("Running code on secure server...");
    try {
        const response = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: selectedLang,
                version: LANGUAGES[selectedLang].version,
                files: [{ content: userCode }]
            })
        });
        const data = await response.json();
        if (data.run) setCodeOutput(data.run.output || "✅ Code executed successfully with no output.");
        else setCodeOutput("❌ Execution Failed. Check your syntax.");
    } catch (err) {
        setCodeOutput(`❌ Connection Error: ${err.message}`);
    } finally {
        setIsRunning(false);
    }
  };

  const triggerAI = (mode) => {
    setAiThinking(true);
    const currentTopic = lessonList[activeLessonIndex];
    const contextData = KNOWLEDGE_BASE[currentTopic] || KNOWLEDGE_BASE['default'];
    setTimeout(() => {
        let response = "";
        if (mode === 'explain') response = `🤖 **Concept Explanation**: ${contextData.facts[0]}`;
        else if (mode === 'challenge') response = `🔥 **Quick Challenge**: ${contextData.challenges[0]}`;
        else if (mode === 'career') response = `🚀 **Career Insight**: ${contextData.career}`;
        else response = "🤖 I am your AI Mentor. How can I help you with this lesson?";
        setAiResponse(response);
        setAiThinking(false);
    }, 1000); 
  };

  if (loading || !userLoaded) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
        <Loader2 className="animate-spin mb-4" size={48} color="#6366f1" />
        <p style={{ fontSize: '1.2rem', fontWeight: '600', color: '#a5b4fc' }}>Preparing your personalized learning environment...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#020617', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
        <h1 className="text-3xl font-bold mb-4">Course Not Found</h1>
        <p className="text-slate-400 mb-8">The course you are looking for does not exist or has been moved.</p>
        <button onClick={() => navigate('/explore')} className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl font-bold">Browse Courses</button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: 'white', fontFamily: "'Inter', sans-serif" }}>
      
      {/* 1. NAVBAR SECTION */}
      <nav style={{ height: '60px', padding: '0 24px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0f172a', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}><ArrowLeft size={18} /> Back</button>
            <div style={{ width: '1px', height: '24px', backgroundColor: '#334155' }} />
            <h1 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>{course.title}</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: '6px 16px', borderRadius: '30px', fontSize: '13px', border: '1px solid #334155' }}>
            <div style={{ width: '100px', height: '6px', backgroundColor: '#334155', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: isCompleted ? '#10b981' : '#6366f1' }} />
            </div>
            <span>{progressPercent}% Complete</span>
        </div>
      </nav>

      {/* 2. MAIN WORKSPACE */}
      <div style={{ height: 'calc(100vh - 60px)', display: 'flex' }}>
        
        {/* LEFT PANEL */}
        <div style={{ flex: '0 0 65%', display: 'flex', flexDirection: 'column', backgroundColor: '#000', borderRight: '1px solid #1e293b' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at center, #1e1b4b 0%, #020617 100%)', position: 'relative' }}>
                {isEnrolled ? (
                  <div style={{ textAlign: 'center' }}>
                      <div className="module-play-ring">
                          <Play size={45} fill="white" />
                      </div>
                      <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '8px' }}>Module {activeLessonIndex + 1}: {lessonList[activeLessonIndex]}</h2>
                      <p style={{ color: '#94a3b8' }}>Click to resume your high-definition video lesson.</p>
                  </div>
                ) : (
                  <div className="premium-enroll-card-v3">
                      <div className="amber-glow-icon">
                        <Lock size={32} color="#f59e0b" fill="#f59e0b" style={{ opacity: 0.9 }} />
                      </div>
                      <h2 className="premium-header-text">Unlock Full Access</h2>
                      <p className="premium-subtext">Enroll now to get instant access to all 6 modules, the interactive AI Mentor, and the live Code Lab environment.</p>
                      <button onClick={handlePurchase} disabled={isProcessing} className="premium-buy-btn-v3">
                        {isProcessing ? <Loader2 className="animate-spin" /> : <><ShoppingCart size={22} /> Buy Course for ${course.price}</>}
                      </button>
                      <div className="secure-footer-v3">
                        <ShieldCheck size={16} color="#34d399" /> 
                        <span>Secure enrollment via EduStream Payments.</span>
                      </div>
                  </div>
                )}
            </div>
            
            <div style={{ padding: '24px 36px', backgroundColor: '#0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1e293b', boxShadow: '0 -10px 25px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
                    <button className="premium-resume-btn">
                        <div className="pulse-ring"></div>
                        <PlayCircle size={22} style={{ position: 'relative', zIndex: 1 }} /> 
                        <span style={{ position: 'relative', zIndex: 1 }}>Resume Lesson</span>
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 16px', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                        <Clock size={18} color="#818cf8" />
                        <span style={{ fontSize: '14px', color: '#a5b4fc', fontWeight: '600', letterSpacing: '0.5px' }}>~15 MINS REMAINING</span>
                    </div>
                </div>
                <button onClick={handleMarkComplete} className={`completion-button ${isCompleted ? 'is-finished' : ''}`}>
                    {isCompleted ? <><CheckCircle size={20} /> Course Completed</> : 'Mark as Completed'}
                </button>
            </div>
        </div>

        {/* ENHANCED CODE LAB - */}
        <div style={{ flex: 1, backgroundColor: '#020617', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #1e293b' }}>
                <button onClick={() => setActiveTab('curriculum')} className={`tab-button ${activeTab === 'curriculum' ? 'active-curriculum' : ''}`}><BookOpen size={18} /> Curriculum</button>
                <button onClick={() => setActiveTab('compiler')} className={`tab-button ${activeTab === 'compiler' ? 'active-compiler' : ''}`}><Code size={18} /> Code Lab</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                {activeTab === 'curriculum' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {lessonList.map((lesson, i) => (
                            <div key={i} onClick={() => setActiveLessonIndex(i)} className={`lesson-item ${activeLessonIndex === i ? 'active' : ''}`}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div className="lesson-number">{i + 1}</div>
                                    <span className="lesson-title">{lesson}</span>
                                </div>
                                {activeLessonIndex === i ? <PlayCircle size={20} color="#6366f1" /> : <ChevronRight size={20} color="#64748b" />}
                            </div>
                        ))}
                    </div>
                ) : (
                    /* THE POLISHED LAB INTERFACE */
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <div className="terminal-header-v2">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Terminal size={18} color="#818cf8" />
                                <span className="terminal-file-name">editor.js</span>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <button onClick={() => setShowLangMenu(!showLangMenu)} className="lang-menu-trigger-v2">
                                    {LANGUAGES[selectedLang].name} <ChevronDown size={14} />
                                </button>
                                {showLangMenu && (
                                    <div className="lang-dropdown-v2">
                                        {Object.keys(LANGUAGES).map(lang => (
                                            <div key={lang} onClick={() => { setSelectedLang(lang); setUserCode(LANGUAGES[lang].snippet); setShowLangMenu(false); }} className="lang-option-v2">{LANGUAGES[lang].name}</div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <textarea 
                          value={userCode} 
                          onChange={(e) => setUserCode(e.target.value)} 
                          spellCheck="false" 
                          className="code-editor-textarea-v2 custom-scrollbar" 
                        />

                        {/* GIANT LIVE PREVIEW WITH DARK-MODE FIX */}
                        <div className="terminal-output-v2 custom-scrollbar">
                            <div className="terminal-dots-v2">
                                <div className="dot red"></div><div className="dot yellow"></div><div className="dot green"></div>
                                <span className="terminal-label-v2">Giant Live Preview</span>
                                <Maximize2 size={14} color="#64748b" style={{ marginLeft: 'auto', cursor: 'pointer' }} />
                            </div>
                            <div className="preview-container-v2">
                              {selectedLang === 'html' ? (
                                  <iframe 
                                    title="preview" 
                                    srcDoc={codeOutput} 
                                    className="html-preview-frame-v2" 
                                  />
                              ) : (
                                  <pre className="terminal-text-v2">{codeOutput || "> System Ready. Click 'Run Code Lab' to execute..."}</pre>
                              )}
                            </div>
                        </div>

                        <button onClick={runCode} disabled={isRunning} className="run-code-button-v2">
                            {isRunning ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} fill="currentColor" />}
                            <span>{isRunning ? "Executing..." : "Run Code Lab"}</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* 3. AI MENTOR SECTION */}
      <section ref={aiSectionRef} className="ai-mentor-section">
        <div style={{ maxWidth: '950px', margin: '0 auto' }}>
            <div className="ai-chat-card-v4">
                <div className="ai-input-wrapper-v4">
                    <input type="text" placeholder="Ask a question about this module..." value={userQuestion} onChange={(e) => setUserQuestion(e.target.value)} />
                    <div className="ai-chat-bubble-icon"><MessageSquare size={18} color="#94a3b8" /></div>
                </div>
                <div className="ai-response-box-v4">
                    {aiThinking ? (
                        <div className="ai-thinking-state">
                            <Sparkles size={40} className="animate-pulse text-indigo-500" />
                            <p>Analyzing context...</p>
                        </div>
                    ) : (
                        <div className="ai-placeholder-text">{aiResponse || "Select a 'Cheat Code' below or ask anything to begin your session."}</div>
                    )}
                </div>
                <div className="ai-cheat-codes-horizontal">
                    <button onClick={() => triggerAI('explain')} className="cheat-btn-v4"><Lightbulb size={18} color="#fbbf24" /><span>Explain Concept</span></button>
                    <button onClick={() => triggerAI('challenge')} className="cheat-btn-v4"><BrainCircuit size={18} color="#ec4899" /><span>Quick Challenge</span></button>
                    <button onClick={() => triggerAI('career')} className="cheat-btn-v4"><Rocket size={18} color="#10b981" /><span>Career Relevance</span></button>
                </div>
            </div>
        </div>
      </section>

      <footer className="page-footer"><p>© 2026 EduStream. Built for the builders of tomorrow. 🚀</p></footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono&display=swap');
        
        .animate-spin { animation: spin 2s linear infinite; }
        .animate-pulse { animation: pulse 1.5s ease-in-out infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }

        /* --- ENHANCED CODE LAB STYLES --- */
        .terminal-header-v2 { display: flex; justify-content: space-between; align-items: center; background: #0d1117; border: 1px solid #30363d; padding: 12px 16px; border-radius: 12px 12px 0 0; }
        .terminal-file-name { font-size: 13px; font-family: 'JetBrains Mono', monospace; color: #8b949e; }
        .lang-menu-trigger-v2 { background: #161b22; border: 1px solid #30363d; color: #c9d1d9; padding: 6px 12px; border-radius: 8px; font-size: 12px; display: flex; align-items: center; gap: 8px; cursor: pointer; }
        .lang-dropdown-v2 { position: absolute; right: 0; top: 110%; background: #161b22; border: 1px solid #30363d; border-radius: 8px; z-index: 100; min-width: 160px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); overflow: hidden; }
        .lang-option-v2 { padding: 10px 14px; font-size: 13px; color: #8b949e; cursor: pointer; transition: all 0.2s; }
        .lang-option-v2:hover { background: #1e293b; color: #ffffff; }

        .code-editor-textarea-v2 { width: 100%; height: 280px; background: #010409; color: #e6edf3; border: 1px solid #30363d; border-top: none; padding: 20px; font-family: 'JetBrains Mono', monospace; font-size: 14px; line-height: 1.6; resize: none; outline: none; transition: border-color 0.3s; }
        .code-editor-textarea-v2:focus { border-color: #6366f1; }

        .terminal-output-v2 { height: 550px; background: #010409; border: 2px solid #3b82f6; border-radius: 16px; margin-top: 24px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 0 40px rgba(59, 130, 246, 0.15); }
        .terminal-dots-v2 { display: flex; align-items: center; gap: 8px; padding: 12px 16px; background: #0d1117; border-bottom: 1px solid #30363d; }
        .dot { width: 10px; height: 10px; border-radius: 50%; }
        .dot.red { background: #ff5f56; } .dot.yellow { background: #ffbd2e; } .dot.green { background: #27c93f; }
        .terminal-label-v2 { margin-left: 12px; font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
        
        .preview-container-v2 { flex: 1; background: #020617; }
        .html-preview-frame-v2 { width: 100%; height: 100%; border: none; background: #020617; }
        .terminal-text-v2 { padding: 24px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #10b981; white-space: pre-wrap; line-height: 1.6; }

        .run-code-button-v2 { width: 100%; margin-top: 16px; padding: 16px; background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); color: white; border: none; border-radius: 12px; font-weight: 800; font-size: 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 12px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3); }
        .run-code-button-v2:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4); opacity: 0.95; }
        .run-code-button-v2:active { transform: translateY(0); }

        /* --- PRE-EXISTING STYLES (DO NOT TOUCH) --- */
        .premium-enroll-card-v3 { text-align: center; padding: 56px; background: rgba(13, 17, 28, 0.85); border-radius: 32px; border: 1px solid rgba(255, 255, 255, 0.08); backdrop-filter: blur(16px); max-width: 520px; box-shadow: 0 40px 100px rgba(0, 0, 0, 0.7); position: relative; margin: 0 auto; }
        .amber-glow-icon { width: 68px; height: 68px; background: rgba(245, 158, 11, 0.1); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 28px; border: 1px solid rgba(245, 158, 11, 0.3); }
        .premium-header-text { font-size: 2.2rem; font-weight: 800; margin-bottom: 14px; color: #ffffff; }
        .premium-subtext { color: #94a3b8; line-height: 1.65; margin-bottom: 40px; font-size: 1.05rem; padding: 0 20px; }
        .premium-buy-btn-v3 { width: 100%; padding: 18px; background: #7c3aed; color: white; border: none; border-radius: 16px; font-weight: 800; font-size: 1.25rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 14px; box-shadow: 0 10px 40px rgba(124, 58, 237, 0.4); }
        .secure-footer-v3 { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 28px; color: #34d399; font-size: 0.95rem; font-weight: 600; }
        .premium-resume-btn { position: relative; background: #1e293b; border: 1px solid #334155; color: white; padding: 12px 28px; border-radius: 14px; cursor: pointer; display: flex; align-items: center; gap: 12px; font-weight: 700; transition: all 0.3s ease; overflow: hidden; }
        .pulse-ring { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 100%; height: 100%; background: rgba(99, 102, 241, 0.2); animation: ring-pulse 2s infinite; }
        @keyframes ring-pulse { 0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; } 50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.3; } 100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; } }
        .completion-button { padding: 14px 32px; background: #1e293b; color: #94a3b8; border: 1px solid #334155; border-radius: 14px; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.4s; }
        .completion-button.is-finished { background: #10b981; color: white; border: none; box-shadow: 0 0 25px rgba(16, 185, 129, 0.5); }
        .tab-button { flex: 1; padding: 18px; color: #94a3b8; border: none; font-weight: 700; cursor: pointer; background: transparent; border-bottom: 3px solid transparent; }
        .active-curriculum { color: white; border-bottom-color: #6366f1; background: #0f172a; }
        .active-compiler { color: #818cf8; border-bottom-color: #818cf8; background: #0f172a; }
        .lesson-item { padding: 18px; background: rgba(30, 41, 59, 0.3); border: 1px solid #334155; border-radius: 14px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; margin-bottom: 8px; }
        .lesson-item.active { background: #1e293b; border-color: #6366f1; }
        .ai-mentor-section { padding: 80px 24px; background: #020617; }
        .ai-chat-card-v4 { background: rgba(15, 23, 42, 0.4); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 28px; padding: 32px; backdrop-filter: blur(20px); box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
        .ai-input-wrapper-v4 { display: flex; align-items: center; background: rgba(0, 0, 0, 0.3); border: 1px solid #1e293b; border-radius: 14px; padding: 12px 20px; margin-bottom: 24px; }
        .ai-input-wrapper-v4 input { flex: 1; background: transparent; border: none; color: white; outline: none; font-size: 1rem; }
        .ai-chat-bubble-icon { padding-left: 12px; border-left: 1px solid #1e293b; }
        .ai-response-box-v4 { min-height: 280px; background: rgba(0, 0, 0, 0.25); border-radius: 20px; border: 1px solid #1e293b; padding: 40px; margin-bottom: 24px; display: flex; align-items: center; justify-content: center; }
        .ai-placeholder-text { color: #cbd5e1; text-align: center; font-size: 1.1rem; line-height: 1.6; }
        .ai-cheat-codes-horizontal { display: flex; flex-direction: row; gap: 16px; width: 100%; }
        .cheat-btn-v4 { flex: 1; display: flex; align-items: center; justify-content: center; gap: 14px; background: rgba(30, 41, 59, 0.4); border: 1px solid #1e293b; padding: 16px 20px; border-radius: 12px; color: white; font-weight: 600; cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
        .cheat-btn-v4:hover { background: #1e293b; transform: translateY(-4px); border-color: #6366f1; }
        .ai-thinking-state { text-align: center; color: #818cf8; }
        .page-footer { text-align: center; padding: 50px 20px; color: #64748b; font-size: 14px; border-top: 1px solid #1e293b; background: #020617; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #30363d; border-radius: 4px; }
      `}</style>
    </div>
  );
};

export default CourseDetails;