import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser, useAuth } from "@clerk/clerk-react"; 
import API from '../api/axiosInstance';
import { PlayCircle, CheckCircle, ArrowLeft, FileText, Loader2 } from 'lucide-react';

const CourseWatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const { getToken } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [activeVideo, setActiveVideo] = useState("");
  const [activeLessonTitle, setActiveLessonTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  // 1. FETCH REAL DATA FROM BACKEND
  useEffect(() => {
    const fetchCourseContent = async () => {
      try {
        const token = await getToken();
        const res = await API.get(`/courses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = res.data.data;
        setCourse(data);

        // Auto-play the first lesson of the first module
        if (data.modules?.[0]?.lessons?.[0]) {
          setActiveVideo(data.modules[0].lessons[0].videoUrl);
          setActiveLessonTitle(data.modules[0].lessons[0].title);
        }
      } catch (err) {
        console.error("Error loading course:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseContent();
  }, [id, getToken]);

  const handleComplete = () => {
    setIsCompleted(true);
    setTimeout(() => {
      navigate('/certificate', { 
        state: { 
          studentName: user?.fullName || user?.firstName || "Student", 
          courseName: course?.title 
        } 
      });
    }, 1500);
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
      <Loader2 className="animate-spin text-blue-500" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-8 pt-24">
      
      <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition">
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: REAL VIDEO PLAYER */}
        <div className="lg:col-span-2">
          <div className="aspect-video bg-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl relative">
            {activeVideo ? (
              <iframe 
                width="100%" 
                height="100%" 
                src={activeVideo.replace("watch?v=", "embed/")} 
                title="Course Video" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">No Video Selected</div>
            )}
          </div>

          <h1 className="text-3xl font-bold mt-6">{activeLessonTitle || course?.title}</h1>
          <p className="text-gray-400 mt-2">{course?.description}</p>
        </div>

        {/* RIGHT: DYNAMIC SYLLABUS */}
        <div className="bg-[#111] p-6 rounded-2xl border border-gray-800 h-fit max-h-[80vh] overflow-y-auto">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileText className="text-blue-500" /> Course Content
          </h3>
          
          <div className="space-y-6">
            {course?.modules?.map((module, mIdx) => (
              <div key={mIdx} className="space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">{module.title}</p>
                {module.lessons.map((lesson, lIdx) => (
                  <button 
                    key={lIdx}
                    onClick={() => {
                      setActiveVideo(lesson.videoUrl);
                      setActiveLessonTitle(lesson.title);
                    }}
                    className={`w-full p-3 rounded-lg border flex items-center gap-3 transition-all ${
                      activeVideo === lesson.videoUrl 
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                      : 'bg-[#1a1a1a] border-gray-800 text-gray-400 hover:border-gray-600'
                    }`}
                  >
                    <PlayCircle size={18} />
                    <span className="text-sm font-medium text-left">{lesson.title}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* PROGRESS & CERTIFICATE */}
          <div className="mt-8 border-t border-gray-800 pt-6">
            <button 
              onClick={handleComplete}
              disabled={isCompleted}
              className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                isCompleted 
                ? 'bg-green-600 text-white cursor-default' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-105'
              }`}
            >
              {isCompleted ? (
                <> <CheckCircle size={20} /> Certificate Unlocked! </>
              ) : (
                "Complete Course & Get Certificate"
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CourseWatch;